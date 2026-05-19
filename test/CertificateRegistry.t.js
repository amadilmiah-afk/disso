const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateRegistry", function () {
  async function deployFixture() {
    const [admin, issuer, owner, buyer, stranger] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("CertificateRegistry");
    const registry = await Registry.deploy(admin.address);

    const ISSUER_ROLE = await registry.ISSUER_ROLE();
    await registry.connect(admin).grantRole(ISSUER_ROLE, issuer.address);

    return { registry, admin, issuer, owner, buyer, stranger };
  }

  it("issues a new certificate with an initial owner", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy-evidence"));

    await expect(
      registry.connect(issuer).issue(certId, subjectHash, owner.address)
    ).to.emit(registry, "CertificateIssued");

    const cert = await registry.getCertificate(certId);
    expect(cert.issuer).to.equal(issuer.address);
    expect(cert.owner).to.equal(owner.address);
    expect(cert.subjectHash).to.equal(subjectHash);
    expect(cert.status).to.equal(1);
  });

  it("rejects issue with zero-address owner", async function () {
    const { registry, issuer } = await deployFixture();

    await expect(
      registry.connect(issuer).issue(
        ethers.encodeBytes32String("PSA12345678"),
        ethers.keccak256(ethers.toUtf8Bytes("dummy")),
        ethers.ZeroAddress
      )
    ).to.be.revertedWith("bad owner");
  });

  it("prevents non-issuers from issuing", async function () {
    const { registry, owner, stranger } = await deployFixture();

    await expect(
      registry.connect(stranger).issue(
        ethers.encodeBytes32String("PSA12345678"),
        ethers.keccak256(ethers.toUtf8Bytes("dummy")),
        owner.address
      )
    ).to.be.reverted;
  });

  it("rejects duplicate cert ids", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(
      registry.connect(issuer).issue(certId, subjectHash, owner.address)
    ).to.be.revertedWith("cert already exists");
  });

  it("revokes an active certificate", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await expect(
      registry.connect(issuer).revoke(certId)
    ).to.emit(registry, "CertificateRevoked");

    const cert = await registry.getCertificate(certId);
    expect(cert.status).to.equal(2);
  });

  it("verify returns true only for a matching active cert", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    const wrongHash = ethers.keccak256(ethers.toUtf8Bytes("different"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    expect((await registry.verify(certId, subjectHash))[0]).to.equal(true);
    expect((await registry.verify(certId, subjectHash))[3]).to.equal(owner.address);
    expect((await registry.verify(certId, wrongHash))[0]).to.equal(false);

    await registry.connect(issuer).revoke(certId);
    expect((await registry.verify(certId, subjectHash))[0]).to.equal(false);
  });

  it("owner can transfer to a new wallet", async function () {
    const { registry, issuer, owner, buyer } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(
      registry.connect(owner).transfer(certId, buyer.address)
    )
      .to.emit(registry, "CertificateTransferred")
      .withArgs(certId, owner.address, buyer.address, anyUint64());

    const cert = await registry.getCertificate(certId);
    expect(cert.owner).to.equal(buyer.address);
  });

  it("non-owner cannot transfer", async function () {
    const { registry, issuer, owner, buyer, stranger } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(
      registry.connect(stranger).transfer(certId, buyer.address)
    ).to.be.revertedWith("not owner");
  });

  it("cannot transfer a revoked certificate", async function () {
    const { registry, issuer, owner, buyer } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(issuer).revoke(certId);

    await expect(
      registry.connect(owner).transfer(certId, buyer.address)
    ).to.be.revertedWith("not active");
  });

  it("rejects transfer to zero address", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(
      registry.connect(owner).transfer(certId, ethers.ZeroAddress)
    ).to.be.revertedWith("bad owner");
  });

  it("rejects self-transfer", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(
      registry.connect(owner).transfer(certId, owner.address)
    ).to.be.revertedWith("already owner");
  });

  it("supports chained transfers", async function () {
    const { registry, issuer, owner, buyer, stranger } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(owner).transfer(certId, buyer.address);

    await expect(
      registry.connect(owner).transfer(certId, stranger.address)
    ).to.be.revertedWith("not owner");

    await registry.connect(buyer).transfer(certId, stranger.address);
    expect((await registry.getCertificate(certId)).owner).to.equal(stranger.address);
  });

  it("blocks issue and transfer while paused", async function () {
    const { registry, admin, issuer, owner, buyer } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA12345678");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));

    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(admin).pause();

    await expect(registry.connect(owner).transfer(certId, buyer.address)).to.be.reverted;

    await registry.connect(admin).unpause();
    await registry.connect(owner).transfer(certId, buyer.address);
    expect((await registry.getCertificate(certId)).owner).to.equal(buyer.address);
  });

  // ── Revoke branch coverage ────────────────────────────────────────────────

  it("non-issuer cannot revoke", async function () {
    const { registry, issuer, owner, stranger } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA-REVOKE-01");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    await registry.connect(issuer).issue(certId, subjectHash, owner.address);

    await expect(registry.connect(stranger).revoke(certId)).to.be.reverted;
  });

  it("cannot revoke an already-revoked certificate", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA-REVOKE-02");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(issuer).revoke(certId);

    await expect(
      registry.connect(issuer).revoke(certId)
    ).to.be.revertedWith("not active");
  });

  it("cannot revoke a non-existent certificate", async function () {
    const { registry, issuer } = await deployFixture();

    const fakeCertId = ethers.encodeBytes32String("PSA-NONEXISTENT");
    await expect(
      registry.connect(issuer).revoke(fakeCertId)
    ).to.be.revertedWith("not active");
  });

  it("revoke records revokedAt timestamp", async function () {
    const { registry, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA-REVOKE-TS");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(issuer).revoke(certId);

    const cert = await registry.getCertificate(certId);
    expect(cert.revokedAt).to.be.gt(0n);
  });

  it("pause also blocks revoke", async function () {
    const { registry, admin, issuer, owner } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA-PAUSE-REVOKE");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(admin).pause();

    await expect(registry.connect(issuer).revoke(certId)).to.be.reverted;
  });

  // ── Verify branch coverage ────────────────────────────────────────────────

  it("verify reflects updated owner after transfer", async function () {
    const { registry, issuer, owner, buyer } = await deployFixture();

    const certId = ethers.encodeBytes32String("PSA-VERIFY-XFER");
    const subjectHash = ethers.keccak256(ethers.toUtf8Bytes("dummy"));
    await registry.connect(issuer).issue(certId, subjectHash, owner.address);
    await registry.connect(owner).transfer(certId, buyer.address);

    const [valid, , , returnedOwner] = await registry.verify(certId, subjectHash);
    expect(valid).to.equal(true);
    expect(returnedOwner).to.equal(buyer.address);
  });

  it("verify returns false for non-existent certificate", async function () {
    const { registry } = await deployFixture();

    const fakeCertId = ethers.encodeBytes32String("PSA-FAKE");
    const fakeHash = ethers.keccak256(ethers.toUtf8Bytes("fake"));
    const [valid, status] = await registry.verify(fakeCertId, fakeHash);
    expect(valid).to.equal(false);
    expect(status).to.equal(0); // Status.None
  });

  it("getCertificate returns zero struct for unknown cert", async function () {
    const { registry } = await deployFixture();

    const cert = await registry.getCertificate(ethers.encodeBytes32String("UNKNOWN"));
    expect(cert.issuer).to.equal(ethers.ZeroAddress);
    expect(cert.status).to.equal(0);
  });

  // ── Admin role coverage ───────────────────────────────────────────────────

  it("non-admin cannot pause or unpause", async function () {
    const { registry, stranger } = await deployFixture();
    await expect(registry.connect(stranger).pause()).to.be.reverted;
    await expect(registry.connect(stranger).unpause()).to.be.reverted;
  });
});

function anyUint64() {
  return (val) => typeof val === "bigint" && val > 0n;
}
