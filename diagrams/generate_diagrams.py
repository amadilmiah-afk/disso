"""
CardCert dissertation diagrams — 10 charts, clean academic style.
Run:  python diagrams/generate_diagrams.py
"""

import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch

OUT = os.path.dirname(os.path.abspath(__file__))

# ── Brand colours ────────────────────────────────────────────────────────────
DARK   = "#064E3B"
MID    = "#059669"
LIGHT  = "#D1FAE5"
BLUE   = "#1E3A5F"
LBLUE  = "#DBEAFE"
WARN   = "#B45309"
LWARN  = "#FEF3C7"
RED    = "#991B1B"
LRED   = "#FEE2E2"
GREY   = "#6B7280"
LGREY  = "#F3F4F6"
WHITE  = "#FFFFFF"
BLACK  = "#111827"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "axes.spines.top": False, "axes.spines.right": False,
    "axes.spines.left": False, "axes.spines.bottom": False,
    "figure.facecolor": WHITE, "axes.facecolor": WHITE,
    "savefig.dpi": 200, "savefig.bbox": "tight",
    "savefig.facecolor": WHITE,
})

# ─────────────────────────────────────────────────────────────────────────────
# helpers
# ─────────────────────────────────────────────────────────────────────────────

def box(ax, cx, cy, w, h, title, sub="", fc=LIGHT, ec=DARK,
        title_size=10, sub_size=8, radius=0.03):
    """Draw a box centred at (cx, cy) with title and optional subtitle."""
    x = cx - w/2
    y = cy - h/2
    patch = FancyBboxPatch((x, y), w, h,
                            boxstyle=f"round,pad=0.002,rounding_size={radius}",
                            fc=fc, ec=ec, linewidth=1.3, zorder=3)
    ax.add_patch(patch)
    if sub:
        ax.text(cx, cy + h*0.18, title, ha="center", va="center",
                fontsize=title_size, fontweight="bold", color=BLACK, zorder=4)
        ax.text(cx, cy - h*0.22, sub, ha="center", va="center",
                fontsize=sub_size, color=GREY, zorder=4)
    else:
        ax.text(cx, cy, title, ha="center", va="center",
                fontsize=title_size, fontweight="bold", color=BLACK, zorder=4)

def arrow(ax, x0, y0, x1, y1, color=DARK, lw=1.6, style="->"):
    ax.annotate("", xy=(x1, y1), xytext=(x0, y0),
                arrowprops=dict(arrowstyle=style, color=color, lw=lw),
                zorder=2)

def edge_label(ax, x0, y0, x1, y1, text, color=DARK, offset=0.0, fs=8):
    mx, my = (x0+x1)/2, (y0+y1)/2
    ax.text(mx, my + offset, text, ha="center", va="center",
            fontsize=fs, color=color,
            bbox=dict(fc=WHITE, ec="none", pad=1.5), zorder=5)

def title_bar(ax, title, subtitle=""):
    ax.text(0.5, 1.02, title, transform=ax.transAxes,
            ha="center", va="bottom", fontsize=14, fontweight="bold", color=DARK)
    if subtitle:
        ax.text(0.5, 0.995, subtitle, transform=ax.transAxes,
                ha="center", va="top", fontsize=9, color=GREY)

def save(fig, name):
    path = os.path.join(OUT, name)
    fig.savefig(path)
    plt.close(fig)
    print(f"  saved -> {name}")


# ─────────────────────────────────────────────────────────────────────────────
# 1. System Architecture — layered, minimal crossings
# ─────────────────────────────────────────────────────────────────────────────
def diagram_system_architecture():
    fig, ax = plt.subplots(figsize=(14, 9))
    ax.set_xlim(0, 14); ax.set_ylim(0, 9)
    ax.axis("off")

    # Layer backgrounds (zones)
    zones = [
        (0.3, 7.25, 13.4, 1.4, "Users",              WHITE, GREY),
        (0.3, 5.40, 13.4, 1.55, "Frontend (React 18 + Vite PWA)", "#F9FAFB", DARK),
        (0.3, 3.45, 13.4, 1.65, "Backend Services (Supabase)",    "#F0FDF4", DARK),
        (0.3, 0.70, 13.4, 2.35, "Ethereum Sepolia Testnet",       "#ECFDF5", MID),
    ]
    for (x, y, w, h, lbl, fc, ec) in zones:
        rect = FancyBboxPatch((x, y), w, h,
                               boxstyle="round,pad=0.02,rounding_size=0.12",
                               fc=fc, ec=ec, lw=1.2, linestyle="--", zorder=0)
        ax.add_patch(rect)
        ax.text(x + 0.2, y + h - 0.22, lbl, ha="left", va="top",
                fontsize=9, color=ec, style="italic", fontweight="bold")

    # Users
    box(ax, 2.5,  7.95, 2.6, 0.75, "Collector / Seller", "Submits a card", LIGHT, DARK, 9.5, 8)
    box(ax, 7.0,  7.95, 2.6, 0.75, "Admin",              "CardCert staff",  LBLUE, BLUE, 9.5, 8)
    box(ax, 11.5, 7.95, 2.6, 0.75, "Buyer / Verifier",   "No account needed", LIGHT, DARK, 9.5, 8)

    # Frontend pages
    box(ax, 2.5,  6.15, 2.8, 0.85, "ApplyPage.jsx",        "Upload photos, enter card", LIGHT, DARK, 9, 7.5)
    box(ax, 7.0,  6.15, 2.8, 0.85, "AdminReviewPage.jsx",  "Review queue, approve/reject", LBLUE, BLUE, 9, 7.5)
    box(ax, 11.5, 6.15, 2.8, 0.85, "VerifyPage.jsx",       "Scan QR or manual entry", LIGHT, DARK, 9, 7.5)

    # Supabase services
    box(ax, 2.3,  4.25, 2.8, 0.85, "Supabase Auth",    "Email + password sessions",   LIGHT, DARK, 9, 7.5)
    box(ax, 7.0,  4.25, 3.0, 0.85, "Supabase Postgres","applications, profiles (RLS)",  LIGHT, DARK, 9, 7.5)
    box(ax, 11.7, 4.25, 2.8, 0.85, "Supabase Storage", "evidence/ bucket (private)",   LIGHT, DARK, 9, 7.5)

    # Blockchain
    box(ax, 4.5, 2.0, 3.4, 0.95, "MetaMask",                "Admin signs tx client-side",       LWARN, WARN, 9.5, 8)
    box(ax, 9.5, 2.0, 4.0, 0.95, "CertificateRegistry.sol", "issue · revoke · transfer · verify", LIGHT, DARK, 9.5, 8)

    # Users -> Frontend
    arrow(ax, 2.5,  7.58, 2.5,  6.58)
    arrow(ax, 7.0,  7.58, 7.0,  6.58)
    arrow(ax, 11.5, 7.58, 11.5, 6.58)

    # Frontend -> Supabase (vertical, same column)
    arrow(ax, 2.5, 5.73, 2.3, 4.68)       # Apply -> Auth
    arrow(ax, 2.5, 5.73, 5.8, 4.68)       # Apply -> DB
    arrow(ax, 7.0, 5.73, 7.0, 4.68)       # Admin -> DB
    arrow(ax, 7.0, 5.73, 11.0, 4.68)      # Admin -> Storage (signed URL)
    arrow(ax, 2.5, 5.73, 11.0, 4.68, color=GREY, lw=1)  # Apply -> Storage (upload)

    # Admin -> MetaMask -> Contract
    arrow(ax, 7.0, 5.73, 4.5, 2.47, color=WARN, lw=1.8)
    arrow(ax, 6.2, 2.0, 7.5, 2.0, color=WARN, lw=1.8)

    # Verify -> Contract (read-only)
    arrow(ax, 11.5, 5.73, 10.0, 2.47, color=MID, lw=1.8)

    # Edge labels — placed clear of boxes
    ax.text(3.9, 5.0, "Upload +\ninsert row", fontsize=7.5, color=DARK, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(9.2, 5.0, "Signed\nURLs", fontsize=7.5, color=DARK, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(5.1, 3.9, "MetaMask\nsignature", fontsize=7.5, color=WARN, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(7.0, 2.1, "issue() / revoke() tx", fontsize=8, color=WARN, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(11.5, 3.9, "verify()\nread-only", fontsize=7.5, color=MID, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))

    title_bar(ax, "CardCert — System Architecture",
              "React 18 PWA  ·  Supabase (Auth / DB / Storage)  ·  Ethereum Sepolia  ·  MetaMask")
    save(fig, "system_architecture.png")


# ─────────────────────────────────────────────────────────────────────────────
# 2. Certificate Lifecycle
# ─────────────────────────────────────────────────────────────────────────────
def diagram_certificate_lifecycle():
    fig, ax = plt.subplots(figsize=(13, 7.5))
    ax.set_xlim(0, 13); ax.set_ylim(0, 7.5)
    ax.axis("off")

    states = [
        (6.5, 6.2, 3.0, 0.9, "PENDING",    "Submitted, awaiting review",    LWARN,  WARN),
        (2.2, 4.0, 3.0, 0.9, "REJECTED",   "Off-chain only (Supabase)",     LRED,   RED),
        (6.5, 4.0, 3.0, 0.9, "ACTIVE",     "Issued on-chain (Status = 1)",  LIGHT,  DARK),
        (10.8, 4.0, 3.0, 0.9, "TRANSFERRED","Owner updated on-chain",       LBLUE,  BLUE),
        (6.5, 1.7, 3.0, 0.9, "REVOKED",    "Status = 2, revokedAt set",     LRED,   RED),
    ]
    for (x, y, w, h, lbl, sub, fc, ec) in states:
        box(ax, x, y, w, h, lbl, sub, fc=fc, ec=ec, title_size=11, sub_size=8.5)

    # Pending -> Rejected
    arrow(ax, 5.3, 5.85, 3.4, 4.35, color=RED, lw=1.8)
    ax.text(3.8, 5.2, "Admin\nrejects", fontsize=9, color=RED, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))

    # Pending -> Active
    arrow(ax, 6.5, 5.75, 6.5, 4.45, color=MID, lw=1.8)
    ax.text(7.4, 5.1, "Admin approves\n+ signs issue()", fontsize=9, color=MID,
            ha="left", bbox=dict(fc=WHITE, ec="none", pad=1))

    # Active -> Transferred
    arrow(ax, 8.0, 4.0, 9.3, 4.0, color=BLUE, lw=1.8)
    ax.text(8.65, 4.28, "Owner calls\ntransfer()", fontsize=9, color=BLUE,
            ha="center", bbox=dict(fc=WHITE, ec="none", pad=1))

    # Transferred self-loop (multiple transfers)
    ax.annotate("", xy=(11.8, 4.45), xytext=(12.3, 4.45),
                arrowprops=dict(arrowstyle="->", color=BLUE, lw=1.5,
                                connectionstyle="arc3,rad=1.4"), zorder=2)
    ax.text(12.6, 4.7, "More\ntransfers", fontsize=8, color=BLUE, ha="left")

    # Active -> Revoked
    arrow(ax, 6.5, 3.55, 6.5, 2.15, color=RED, lw=1.8)
    ax.text(7.3, 2.85, "Issuer calls\nrevoke()", fontsize=9, color=RED,
            ha="left", bbox=dict(fc=WHITE, ec="none", pad=1))

    # Transferred -> Revoked (slanted)
    arrow(ax, 9.9, 3.55, 7.7, 2.1, color=RED, lw=1.5)
    ax.text(9.3, 2.6, "Revoke at\nany time", fontsize=8.5, color=RED,
            ha="left", bbox=dict(fc=WHITE, ec="none", pad=1))

    # Revoked constraint note
    ax.text(6.5, 0.75,
            "Revoked certificates CANNOT be transferred  ·  verify() returns valid = false",
            ha="center", va="center", fontsize=10, color=RED, fontweight="bold",
            bbox=dict(fc=LRED, ec=RED, pad=6, boxstyle="round,pad=0.4"))

    # Legend
    legend_items = [
        mpatches.Patch(fc=LWARN, ec=WARN,  label="Off-chain only"),
        mpatches.Patch(fc=LIGHT, ec=DARK,  label="On-chain: Active"),
        mpatches.Patch(fc=LBLUE, ec=BLUE,  label="On-chain: owner updated"),
        mpatches.Patch(fc=LRED,  ec=RED,   label="On-chain: Revoked / terminal"),
    ]
    ax.legend(handles=legend_items, loc="upper left", fontsize=8.5,
              framealpha=0.95, edgecolor=DARK)

    title_bar(ax, "CardCert — Certificate Lifecycle",
              "States across Supabase (off-chain) and CertificateRegistry.sol (on-chain)")
    save(fig, "certificate_lifecycle.png")


# ─────────────────────────────────────────────────────────────────────────────
# 3. Data Flow Diagram
# ─────────────────────────────────────────────────────────────────────────────
def diagram_data_flow():
    fig, ax = plt.subplots(figsize=(15, 9))
    ax.set_xlim(0, 15); ax.set_ylim(0, 9)
    ax.axis("off")

    # Zones
    rect_sb = FancyBboxPatch((0.3, 2.2), 6.7, 6.0,
                              boxstyle="round,pad=0.02,rounding_size=0.15",
                              fc="#F0FDF4", ec=DARK, lw=1.3, linestyle="--", zorder=0)
    ax.add_patch(rect_sb)
    ax.text(3.65, 8.0, "SUPABASE  (Off-Chain)", ha="center", va="center",
            fontsize=12, color=DARK, fontweight="bold")

    rect_bc = FancyBboxPatch((8.0, 2.2), 6.7, 6.0,
                              boxstyle="round,pad=0.02,rounding_size=0.15",
                              fc="#ECFDF5", ec=MID, lw=1.3, linestyle="--", zorder=0)
    ax.add_patch(rect_bc)
    ax.text(11.35, 8.0, "ETHEREUM SEPOLIA  (On-Chain)", ha="center", va="center",
            fontsize=12, color=MID, fontweight="bold")

    # Supabase rows
    sb = [
        (3.65, 7.25, 6.0, 0.7, "Auth",          "user_id, email, session token"),
        (3.65, 6.35, 6.0, 0.7, "applications (input)",
         "serial, card_name, grade, year,\ngrading_company, notes, owner_address, evidence_paths[]"),
        (3.65, 5.20, 6.0, 0.7, "applications (after approval)",
         "cert_id, subject_hash, tx_hash, status,\nreviewed_at, reviewed_by"),
        (3.65, 4.05, 6.0, 0.7, "Storage: evidence/",
         "Evidence photos, private bucket\n(signed URLs only)"),
        (3.65, 3.00, 6.0, 0.7, "profiles",      "wallet_address"),
    ]
    for (x, y, w, h, title, sub) in sb:
        box(ax, x, y, w, h, title, sub, fc=LIGHT, ec=DARK,
            title_size=9, sub_size=7.5)

    # Blockchain rows
    bc = [
        (11.35, 7.25, 6.0, 0.7, "certId",       "bytes32 = keccak256(serial)"),
        (11.35, 6.35, 6.0, 0.7, "subjectHash",  "bytes32 = keccak256(serial, grade,\ncardName, year)"),
        (11.35, 5.20, 6.0, 0.7, "Certificate struct",
         "issuer, owner, subjectHash, status,\nissuedAt, revokedAt"),
        (11.35, 4.05, 6.0, 0.7, "Immutable event log",
         "CertificateIssued, CertificateTransferred,\nCertificateRevoked"),
        (11.35, 3.00, 6.0, 0.7, "verify() return",
         "valid, status, issuer, owner,\nissuedAt, revokedAt"),
    ]
    for (x, y, w, h, title, sub) in bc:
        box(ax, x, y, w, h, title, sub, fc=LIGHT, ec=DARK,
            title_size=9, sub_size=7.5)

    # Cross-zone flows (one label only, clear spacing)
    flows = [
        (6.65, 6.35, 8.35, 7.25),   # app row -> certId
        (6.65, 5.20, 8.35, 6.35),   # app approval -> subjectHash
        (6.65, 5.20, 8.35, 5.20),   # app approval -> struct (tx hash linked)
    ]
    for (x0, y0, x1, y1) in flows:
        arrow(ax, x0, y0, x1, y1, color=MID, lw=1.4)

    ax.text(7.5, 7.0, "cert_id\nwritten", fontsize=7, color=MID, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(7.5, 5.95, "subjectHash\nstored", fontsize=7, color=MID, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))
    ax.text(7.5, 5.45, "tx_hash\nreturned", fontsize=7, color=MID, ha="center",
            bbox=dict(fc=WHITE, ec="none", pad=1))

    # Bottom panel — QR code flow
    qr_rect = FancyBboxPatch((0.5, 0.6), 14.0, 1.25,
                              boxstyle="round,pad=0.02,rounding_size=0.1",
                              fc=LIGHT, ec=DARK, lw=1.3, zorder=0)
    ax.add_patch(qr_rect)
    ax.text(7.5, 1.52, "QR Code Pipeline",
            ha="center", fontsize=10, fontweight="bold", color=DARK)
    ax.text(7.5, 1.05,
            "CertQR.jsx encodes { certId, subjectHash } as a QR → buyer scans → VerifyPage parses → "
            "contract.verify(certId, subjectHash) via read-only ethers.JsonRpcProvider → VerifyResult.jsx",
            ha="center", fontsize=8.5, color=BLACK)

    title_bar(ax, "CardCert — Data Flow",
              "What is stored in Supabase vs. what is written / read on Ethereum")
    save(fig, "data_flow.png")


# ─────────────────────────────────────────────────────────────────────────────
# 4. Smart Contract Function Access Control
# ─────────────────────────────────────────────────────────────────────────────
def diagram_access_control():
    fig, ax = plt.subplots(figsize=(14, 7.5))
    ax.axis("off")

    cols = ["Function", "Access Role", "On-chain Guard", "Description"]
    rows = [
        ["issue(certId, subjectHash, initialOwner)",
         "ISSUER_ROLE",
         "onlyRole(ISSUER_ROLE)\nwhenNotPaused",
         "Issues a new certificate; reverts if certId\nalready exists"],
        ["revoke(certId)",
         "ISSUER_ROLE",
         "onlyRole(ISSUER_ROLE)\nwhenNotPaused",
         "Permanently revokes an active certificate"],
        ["transfer(certId, newOwner)",
         "Current owner\n(cert.owner == msg.sender)",
         "require(owner == sender)\nwhenNotPaused",
         "Transfers ownership; only active certs can\nbe transferred"],
        ["verify(certId, subjectHash)",
         "PUBLIC (no role)",
         "view (read-only)",
         "Returns valid + status + issuer + owner\n+ issuedAt + revokedAt"],
        ["getCertificate(certId)",
         "PUBLIC (no role)",
         "view (read-only)",
         "Returns full Certificate struct"],
        ["pause()",
         "DEFAULT_ADMIN_ROLE",
         "onlyRole(DEFAULT_ADMIN_ROLE)",
         "Emergency stop — blocks issue, revoke,\nand transfer"],
        ["unpause()",
         "DEFAULT_ADMIN_ROLE",
         "onlyRole(DEFAULT_ADMIN_ROLE)",
         "Re-enables all paused functions"],
        ["grantRole(role, account)",
         "DEFAULT_ADMIN_ROLE",
         "OpenZeppelin AccessControl",
         "Grants ISSUER_ROLE to another address"],
    ]

    row_colors = []
    for r in rows:
        role = r[1]
        if "ISSUER_ROLE" in role:
            row_colors.append(LIGHT)
        elif "PUBLIC" in role:
            row_colors.append(LBLUE)
        elif "DEFAULT_ADMIN" in role:
            row_colors.append(LWARN)
        else:
            row_colors.append(LGREY)

    col_widths = [0.32, 0.20, 0.22, 0.26]
    tbl = ax.table(cellText=rows, colLabels=cols,
                   cellLoc="left", loc="center",
                   colWidths=col_widths)
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(8.5)
    tbl.scale(1, 2.7)

    for (r, c), cell in tbl.get_celld().items():
        cell.set_edgecolor(DARK)
        cell.set_linewidth(0.7)
        if r == 0:
            cell.set_facecolor(DARK)
            cell.set_text_props(color=WHITE, fontweight="bold", fontsize=9.5)
        else:
            cell.set_facecolor(row_colors[r-1])
            cell.set_text_props(color=BLACK)
        cell.PAD = 0.07

    legend_items = [
        mpatches.Patch(fc=LIGHT, ec=DARK, label="ISSUER_ROLE"),
        mpatches.Patch(fc=LGREY, ec=GREY, label="Current owner"),
        mpatches.Patch(fc=LBLUE, ec=BLUE, label="PUBLIC (no auth)"),
        mpatches.Patch(fc=LWARN, ec=WARN, label="DEFAULT_ADMIN_ROLE"),
    ]
    ax.legend(handles=legend_items, loc="lower center", ncol=4, fontsize=9,
              bbox_to_anchor=(0.5, -0.02), framealpha=0.95, edgecolor=DARK)

    ax.set_title("CardCert — Smart Contract Function Access Control\n"
                 "CertificateRegistry.sol · Solidity 0.8.24 · OpenZeppelin AccessControl + Pausable",
                 fontsize=13, color=DARK, fontweight="bold", pad=22)
    save(fig, "access_control.png")


# ─────────────────────────────────────────────────────────────────────────────
# 5. Test Coverage Bar Chart
# ─────────────────────────────────────────────────────────────────────────────
def diagram_coverage():
    fig, ax = plt.subplots(figsize=(9, 5.5))

    cats = ["Statement", "Function", "Line", "Branch"]
    vals = [100.0, 100.0, 100.0, 96.43]
    colors = [MID, MID, MID, DARK]

    bars = ax.bar(cats, vals, color=colors, width=0.55, zorder=3,
                  edgecolor=WHITE, linewidth=1)
    ax.set_ylim(0, 115)
    ax.set_ylabel("Coverage (%)", fontsize=11, color=BLACK)
    ax.yaxis.set_tick_params(labelsize=10)
    ax.xaxis.set_tick_params(labelsize=11)
    ax.axhline(100, color=GREY, lw=1, linestyle="--", zorder=2)
    ax.text(len(cats) - 0.5, 102, "100% target", fontsize=9, color=GREY, ha="right")

    for bar, val in zip(bars, vals):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1.5,
                f"{val:.2f}%", ha="center", va="bottom", fontsize=12,
                fontweight="bold", color=DARK)

    ax.set_facecolor(WHITE)
    ax.spines["bottom"].set_visible(True); ax.spines["bottom"].set_color(DARK)
    ax.spines["left"].set_visible(True);   ax.spines["left"].set_color(DARK)
    ax.grid(axis="y", color=LGREY, zorder=1)

    ax.set_title("CardCert — Smart Contract Test Coverage\n"
                 "npx hardhat coverage  ·  solidity-coverage  ·  22 tests passing",
                 fontsize=13, color=DARK, fontweight="bold", pad=14)
    save(fig, "coverage_chart.png")


# ─────────────────────────────────────────────────────────────────────────────
# 6. Gas Cost Charts — labels OUTSIDE bars, roomy layout
# ─────────────────────────────────────────────────────────────────────────────
def diagram_gas_costs():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6),
                                    gridspec_kw={"width_ratios": [2.2, 1]})

    # Left: function gas costs
    labels = ["issue()", "grantRole()", "pause()", "transfer()", "revoke()", "unpause()"]
    costs  = [120000,    52081,         47438,    34832,        34347,     25491]
    bar_colors = [DARK, GREY, WARN, MID, RED, GREY]

    y_pos = list(range(len(labels)))
    bars = ax1.barh(y_pos, costs, color=bar_colors,
                    edgecolor=WHITE, linewidth=1, zorder=3)
    ax1.set_yticks(y_pos)
    ax1.set_yticklabels(labels, fontsize=11)
    ax1.invert_yaxis()
    ax1.set_xlabel("Gas units", fontsize=11)
    ax1.set_title("Function Gas Costs\nmean, unoptimised, Solidity 0.8.24",
                  fontsize=11.5, color=DARK, fontweight="bold", pad=10)
    ax1.xaxis.set_tick_params(labelsize=9)
    ax1.grid(axis="x", color=LGREY, zorder=1)
    ax1.spines["bottom"].set_visible(True); ax1.spines["bottom"].set_color(DARK)
    ax1.spines["left"].set_visible(True);   ax1.spines["left"].set_color(DARK)
    ax1.set_xlim(0, 150000)

    for bar, val in zip(bars, costs):
        ax1.text(bar.get_width() + 2500, bar.get_y() + bar.get_height()/2,
                 f"{val:,}", va="center", fontsize=10, color=DARK, fontweight="bold")

    # Right: deployment
    ax2.bar(["Deployment"], [1607507], color=DARK, width=0.45,
            edgecolor=WHITE, zorder=3)
    ax2.set_title("Contract Deployment\n5.4% of 30M block gas limit",
                  fontsize=11.5, color=DARK, fontweight="bold", pad=10)
    ax2.set_ylabel("Gas units", fontsize=11)
    ax2.yaxis.set_tick_params(labelsize=9)
    ax2.xaxis.set_tick_params(labelsize=11)
    ax2.grid(axis="y", color=LGREY, zorder=1)
    ax2.spines["bottom"].set_visible(True); ax2.spines["bottom"].set_color(DARK)
    ax2.spines["left"].set_visible(True);   ax2.spines["left"].set_color(DARK)
    ax2.set_ylim(0, 2000000)

    ax2.text(0, 1607507 + 60000, "1,607,507", ha="center", fontsize=13,
             fontweight="bold", color=DARK)

    fig.suptitle("CardCert — Gas Cost Analysis  ·  hardhat-gas-reporter",
                 fontsize=13, color=DARK, fontweight="bold", y=1.00)
    plt.tight_layout()
    save(fig, "gas_costs.png")


# ─────────────────────────────────────────────────────────────────────────────
# 7. Test Summary — grouped bar chart
# ─────────────────────────────────────────────────────────────────────────────
def diagram_test_summary():
    fig, ax = plt.subplots(figsize=(11, 6))

    cats = ["Issuance", "Revocation", "Transfer", "Pause /\nUnpause",
            "Verification", "Access\nControl"]
    counts = [4, 5, 6, 3, 3, 1]
    colors = [DARK, RED, BLUE, WARN, MID, GREY]

    bars = ax.bar(cats, counts, color=colors, width=0.6, zorder=3,
                  edgecolor=WHITE, linewidth=1)
    for bar, val in zip(bars, counts):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.15,
                str(val), ha="center", va="bottom", fontsize=13,
                fontweight="bold", color=DARK)

    ax.set_ylim(0, 8)
    ax.set_ylabel("Number of passing tests", fontsize=11)
    ax.xaxis.set_tick_params(labelsize=10.5)
    ax.yaxis.set_tick_params(labelsize=10)
    ax.grid(axis="y", color=LGREY, zorder=1)
    ax.spines["bottom"].set_visible(True); ax.spines["bottom"].set_color(DARK)
    ax.spines["left"].set_visible(True);   ax.spines["left"].set_color(DARK)

    # Total badge (below the axes so it doesn't overlap bars)
    ax.text(0.5, -0.24,
            "Total: 22 passing  ·  0 failing  ·  npx hardhat test  ·  test/CertificateRegistry.t.js",
            transform=ax.transAxes, ha="center", fontsize=10.5,
            fontweight="bold", color=WHITE,
            bbox=dict(fc=DARK, pad=7, boxstyle="round,pad=0.4"))

    ax.set_title("CardCert — Smart Contract Test Summary\n"
                 "22 passing tests grouped by behavioural category",
                 fontsize=13, color=DARK, fontweight="bold", pad=14)
    plt.subplots_adjust(bottom=0.24)
    save(fig, "test_summary.png")


# ─────────────────────────────────────────────────────────────────────────────
# 8. STRIDE Security Analysis
# ─────────────────────────────────────────────────────────────────────────────
def diagram_stride():
    fig, ax = plt.subplots(figsize=(15, 8.5))
    ax.axis("off")

    rows = [
        ["S — Spoofing",
         "Attacker claims to own a certificate\nor impersonates the admin",
         "Supabase email/password auth + session tokens;\nMetaMask wallet signature required on-chain;\nRLS policies enforce user_id ownership"],
        ["T — Tampering",
         "Attacker modifies card details or\nevidence photos after issuance",
         "subjectHash = keccak256(serial, grade, cardName, year)\nstored on-chain — any change breaks verify();\nevidence photos in private Storage (signed URLs only)"],
        ["R — Repudiation",
         "Admin denies approving or\nrevoking a certificate",
         "All on-chain actions emit immutable events\n(CertificateIssued / Transferred / Revoked);\ntx_hash stored in Supabase applications table"],
        ["I — Information\n     Disclosure",
         "Evidence photos leaked or\nuser data exposed",
         "evidence/ bucket private; access via short-lived\nsigned URLs only; RLS blocks cross-user reads;\nno private keys in browser — MetaMask holds admin key"],
        ["D — Denial of\n     Service",
         "Spam applications flood the queue;\ncontract bricked",
         "Supabase Auth gates submissions;\npause()/unpause() emergency stop (ADMIN_ROLE);\nSepolia rate limits apply"],
        ["E — Elevation of\n     Privilege",
         "Non-admin gains ISSUER_ROLE\nor approves own card",
         "OpenZeppelin AccessControl: grantRole restricted\nto DEFAULT_ADMIN_ROLE; RLS prevents users writing\nstatus/cert_id; admin UI behind AuthGuard + isAdmin"],
    ]

    col_widths = [0.17, 0.30, 0.53]
    tbl = ax.table(cellText=rows,
                   colLabels=["STRIDE Threat", "CardCert Risk", "Mitigation"],
                   cellLoc="left", loc="center", colWidths=col_widths)
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(9)
    tbl.scale(1, 3.0)

    row_bg = [LRED, LRED, LWARN, LWARN, LBLUE, LBLUE]
    for (r, c), cell in tbl.get_celld().items():
        cell.set_edgecolor(DARK)
        cell.set_linewidth(0.7)
        if r == 0:
            cell.set_facecolor(DARK)
            cell.set_text_props(color=WHITE, fontweight="bold", fontsize=10.5)
        else:
            if c == 0:
                cell.set_facecolor(row_bg[r-1])
                cell.set_text_props(color=BLACK, fontweight="bold")
            elif c == 1:
                cell.set_facecolor(row_bg[r-1])
                cell.set_text_props(color=BLACK)
            else:
                cell.set_facecolor(LGREY)
                cell.set_text_props(color=BLACK)
        cell.PAD = 0.08

    ax.set_title("CardCert — STRIDE Security Analysis\n"
                 "Threat modelling across frontend, Supabase backend, and smart contract",
                 fontsize=13, color=DARK, fontweight="bold", pad=22)
    save(fig, "stride_security.png")


# ─────────────────────────────────────────────────────────────────────────────
# 9. On-chain Provenance Timeline
# ─────────────────────────────────────────────────────────────────────────────
def diagram_provenance():
    fig, ax = plt.subplots(figsize=(15, 7))
    ax.set_xlim(0, 15); ax.set_ylim(0, 7)
    ax.axis("off")

    events = [
        (2.0, "CertificateIssued", MID, LIGHT,
         ["Block  #7,842,301",
          "Issuer 0x1A2b...3C4d",
          "Owner  0xABCD...1234",
          "certId 0x9f3a...e821"]),
        (5.85, "CertificateTransferred", BLUE, LBLUE,
         ["Block  #7,855,120",
          "From   0xABCD...1234",
          "To     0xDEF0...5678",
          "tx     0x4a7c...b291"]),
        (9.7, "CertificateTransferred", BLUE, LBLUE,
         ["Block  #7,901,445",
          "From   0xDEF0...5678",
          "To     0x9876...FEED",
          "tx     0x8b3f...ca44"]),
        (13.5, "CertificateRevoked", RED, LRED,
         ["Block  #7,950,002",
          "By     0x1A2b...3C4d",
          "Status  2 (Revoked)",
          "tx     0xc21a...f9dd"]),
    ]

    # Timeline bar
    ax.plot([1, 14.5], [2.8, 2.8], color=DARK, lw=3, zorder=1)

    # Event boxes
    for (x, title, ec, fc, lines) in events:
        # Box
        bx = FancyBboxPatch((x - 1.55, 3.35), 3.1, 2.4,
                             boxstyle="round,pad=0.02,rounding_size=0.08",
                             fc=fc, ec=ec, lw=1.5, zorder=2)
        ax.add_patch(bx)
        ax.text(x, 5.45, title, ha="center", va="center",
                fontsize=10, fontweight="bold", color=ec)
        for i, line in enumerate(lines):
            ax.text(x, 4.95 - i * 0.36, line, ha="center", va="center",
                    fontsize=9, color=BLACK, family="monospace")
        # Connector to timeline
        ax.plot([x, x], [3.35, 2.8], color=ec, lw=1.5, zorder=2)
        # Dot
        ax.plot(x, 2.8, "o", color=ec, ms=14, zorder=4,
                markeredgecolor=WHITE, markeredgewidth=1.5)
        # Etherscan annotation below
        ax.text(x, 2.35, "View on sepolia.etherscan.io",
                ha="center", va="center", fontsize=8, color=ec, style="italic")

    # Arrows between dots
    for i in range(len(events) - 1):
        x0 = events[i][0] + 0.25
        x1 = events[i+1][0] - 0.25
        ax.annotate("", xy=(x1, 2.8), xytext=(x0, 2.8),
                    arrowprops=dict(arrowstyle="->", color=DARK, lw=2))

    # Source note
    ax.text(7.75, 1.2,
            "Read via  contract.queryFilter( CertificateIssued | CertificateTransferred | CertificateRevoked )\n"
            "in useRegistry.js → getTransferHistory()  —  data comes directly from Ethereum, not CardCert servers",
            ha="center", va="center", fontsize=10, color=DARK,
            bbox=dict(fc=LIGHT, ec=DARK, pad=8, boxstyle="round,pad=0.4"))

    title_bar(ax, "CardCert — On-Chain Provenance Trail",
              "Tamper-proof chain-of-custody read directly from Ethereum event logs")
    save(fig, "provenance_timeline.png")


# ─────────────────────────────────────────────────────────────────────────────
# 10. Buyer Verification Flow — vertical with clear branches
# ─────────────────────────────────────────────────────────────────────────────
def diagram_verification_flow():
    fig, ax = plt.subplots(figsize=(13, 10))
    ax.set_xlim(0, 13); ax.set_ylim(0, 10)
    ax.axis("off")

    # Top row: input alternatives
    box(ax, 3.25, 9.05, 4.2, 0.9, "Buyer scans QR code",
        "html5-qrcode · QRScanner.jsx", LIGHT, DARK, 10.5, 8.5)
    box(ax, 9.75, 9.05, 4.2, 0.9, "Manual entry form",
        "serial, cardName, grade, year", LGREY, GREY, 10.5, 8.5)

    ax.text(6.5, 9.05, "OR", ha="center", va="center",
            fontsize=11, color=GREY, fontweight="bold",
            bbox=dict(fc=WHITE, ec=GREY, pad=4, boxstyle="round,pad=0.3"))

    # Row 2
    box(ax, 6.5, 7.45, 5.4, 0.9, "VerifyPage.jsx opens",
        "Public route — no account needed", LIGHT, DARK, 10.5, 8.5)
    arrow(ax, 3.25, 8.6,  6.0, 7.90, lw=1.8)
    arrow(ax, 9.75, 8.6, 7.0, 7.90, lw=1.8)

    # Row 3: parsing
    box(ax, 3.25, 5.85, 4.4, 0.9, "parseQrPayload()",
        "→ { certId, subjectHash }", LIGHT, DARK, 10.5, 8.5)
    box(ax, 9.75, 5.85, 4.4, 0.9, "computeCertId() +\ncomputeSubjectHash()",
        "utils/evidence.js", LGREY, GREY, 10.5, 8.5)
    arrow(ax, 5.8, 7.0,  3.75, 6.30, lw=1.8)
    arrow(ax, 7.2, 7.0,  9.25, 6.30, lw=1.8)

    # Row 4: provider + contract call
    box(ax, 6.5, 4.25, 6.0, 0.9, "ethers.JsonRpcProvider",
        "read-only · SEPOLIA_RPC · no MetaMask needed", LBLUE, BLUE, 10.5, 8.5)
    arrow(ax, 3.25, 5.4,  5.5, 4.70, lw=1.8)
    arrow(ax, 9.75, 5.4,  7.5, 4.70, lw=1.8)

    box(ax, 6.5, 2.85, 6.0, 0.9, "contract.verify(certId, subjectHash)",
        "CertificateRegistry.sol  →  (valid, status, owner, ...)", LIGHT, DARK, 10.5, 8.5)
    arrow(ax, 6.5, 3.80, 6.5, 3.30, lw=1.8)

    # Result branches — row 5
    box(ax, 2.0,  1.1, 3.3, 0.9, "VALID",
        "valid=true · Active · hash matches", LIGHT, DARK, 10.5, 8.5)
    box(ax, 6.5,  1.1, 3.3, 0.9, "INVALID",
        "valid=false · hash mismatch or not found", LRED, RED, 10.5, 8.5)
    box(ax, 11.0, 1.1, 3.3, 0.9, "REVOKED",
        "valid=false · Status = Revoked", LRED, RED, 10.5, 8.5)

    arrow(ax, 5.5, 2.40, 2.5, 1.55, color=MID, lw=1.6)
    arrow(ax, 6.5, 2.40, 6.5, 1.55, color=RED, lw=1.6)
    arrow(ax, 7.5, 2.40, 10.5, 1.55, color=RED, lw=1.6)

    ax.text(4.0, 2.0, "valid=true", fontsize=9, color=MID,
            bbox=dict(fc=WHITE, ec="none", pad=1), ha="center")
    ax.text(9.0, 2.0, "Status=Revoked", fontsize=9, color=RED,
            bbox=dict(fc=WHITE, ec="none", pad=1), ha="center")

    title_bar(ax, "CardCert — Buyer Verification Flow",
              "VerifyPage.jsx → ethers.JsonRpcProvider → CertificateRegistry.verify() → VerifyResult.jsx")
    save(fig, "verification_flow.png")


# ─────────────────────────────────────────────────────────────────────────────
# run all
# ─────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("Generating CardCert dissertation diagrams...")
    diagram_system_architecture()
    diagram_certificate_lifecycle()
    diagram_data_flow()
    diagram_access_control()
    diagram_coverage()
    diagram_gas_costs()
    diagram_test_summary()
    diagram_stride()
    diagram_provenance()
    diagram_verification_flow()
    print("\nDone. All PNGs saved to:", OUT)
