// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract CertificateRegistry is AccessControl, Pausable {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");

    enum Status { None, Active, Revoked }

    struct Certificate {
        address issuer;
        address owner;
        bytes32 subjectHash;
        Status status;
        uint64 issuedAt;
        uint64 revokedAt;
    }

    mapping(bytes32 => Certificate) private certificates;

    event CertificateIssued(
        bytes32 indexed certId,
        address indexed issuer,
        address indexed initialOwner,
        bytes32 subjectHash,
        uint64 issuedAt
    );

    event CertificateRevoked(
        bytes32 indexed certId,
        address indexed revokedBy,
        uint64 revokedAt
    );

    event CertificateTransferred(
        bytes32 indexed certId,
        address indexed from,
        address indexed to,
        uint64 at
    );

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) { _pause(); }
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) { _unpause(); }

    function issue(bytes32 certId, bytes32 subjectHash, address initialOwner)
        external
        whenNotPaused
        onlyRole(ISSUER_ROLE)
    {
        require(initialOwner != address(0), "bad owner");

        Certificate storage cert = certificates[certId];
        require(cert.status == Status.None, "cert already exists");

        cert.issuer = msg.sender;
        cert.owner = initialOwner;
        cert.subjectHash = subjectHash;
        cert.status = Status.Active;
        cert.issuedAt = uint64(block.timestamp);

        emit CertificateIssued(certId, msg.sender, initialOwner, subjectHash, cert.issuedAt);
    }

    function revoke(bytes32 certId) external whenNotPaused onlyRole(ISSUER_ROLE) {
        Certificate storage cert = certificates[certId];
        require(cert.status == Status.Active, "not active");

        cert.status = Status.Revoked;
        cert.revokedAt = uint64(block.timestamp);

        emit CertificateRevoked(certId, msg.sender, cert.revokedAt);
    }

    // Revoked certs are intentionally frozen — only active owners can transfer.
    function transfer(bytes32 certId, address newOwner) external whenNotPaused {
        require(newOwner != address(0), "bad owner");

        Certificate storage cert = certificates[certId];
        require(cert.status == Status.Active, "not active");
        require(cert.owner == msg.sender, "not owner");
        require(newOwner != cert.owner, "already owner");

        address prev = cert.owner;
        cert.owner = newOwner;

        emit CertificateTransferred(certId, prev, newOwner, uint64(block.timestamp));
    }

    function verify(bytes32 certId, bytes32 subjectHash)
        external
        view
        returns (
            bool valid,
            Status status,
            address issuer,
            address owner,
            uint64 issuedAt,
            uint64 revokedAt
        )
    {
        Certificate storage cert = certificates[certId];

        status = cert.status;
        issuer = cert.issuer;
        owner = cert.owner;
        issuedAt = cert.issuedAt;
        revokedAt = cert.revokedAt;

        valid = cert.status == Status.Active
            && cert.subjectHash == subjectHash
            && cert.issuer != address(0);
    }

    function getCertificate(bytes32 certId) external view returns (Certificate memory) {
        return certificates[certId];
    }
}
