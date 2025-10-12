// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IInstitutionRegistry {
    function isInstitutionVerified(address wallet) external view returns (bool);
}

contract CertificateRegistry {
    enum Status { Unknown, Issued, Revoked, Superseded }

    struct Certificate {
        address issuer;      // institution wallet address
        address student;     // student wallet address (may be address(0) if not set)
        bytes32 certHash;    // sha256(cert) as bytes32
        bytes32 certificateId; // unique id (derived off-chain or computed on-chain)
        string uri;          // off-chain pointer (IPFS / cloud URL) - avoid PII
        uint256 issuedAt;    // block timestamp
        Status status;
    }

    address public owner;
    IInstitutionRegistry public institutionRegistry;

    // certificateId => Certificate
    mapping(bytes32 => Certificate) private certificates;

    // issuer => list of certificateIds
    mapping(address => bytes32[]) private issuerCertificates;

    // student => list of certificateIds
    mapping(address => bytes32[]) private studentCertificates;

    // certHash => certificateId (helps lookup by hash)
    mapping(bytes32 => bytes32) private hashToCertificateId;

    event CertificateIssued(bytes32 indexed certificateId, address indexed issuer, address indexed student, bytes32 certHash, string uri, uint256 ts);
    event CertificateRevoked(bytes32 indexed certificateId, address indexed caller, uint256 ts);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    modifier onlyVerifiedIssuer() {
        require(address(institutionRegistry) != address(0), "InstitutionRegistry not set");
        require(institutionRegistry.isInstitutionVerified(msg.sender), "Not a verified issuer");
        _;
    }

    constructor(address _institutionRegistry) {
        owner = msg.sender;
        institutionRegistry = IInstitutionRegistry(_institutionRegistry);
    }

    /// @notice Issue a certificate anchor on-chain. Only callable by a verified issuer (institution wallet).
    function issueCertificate(
        bytes32 certificateId,
        address student,
        bytes32 certHash,
        string calldata uri
    ) external onlyVerifiedIssuer {
        require(certificateId != bytes32(0), "invalid certificateId");
        require(certificates[certificateId].issuedAt == 0, "certificate already exists");
        // optionally ensure certHash not already registered
        require(hashToCertificateId[certHash] == bytes32(0), "certHash already anchored");

        certificates[certificateId] = Certificate({
            issuer: msg.sender,
            student: student,
            certHash: certHash,
            certificateId: certificateId,
            uri: uri,
            issuedAt: block.timestamp,
            status: Status.Issued
        });

        issuerCertificates[msg.sender].push(certificateId);
        if (student != address(0)) {
            studentCertificates[student].push(certificateId);
        }
        hashToCertificateId[certHash] = certificateId;

        emit CertificateIssued(certificateId, msg.sender, student, certHash, uri, block.timestamp);
    }

    /// @notice Revoke a certificate. Can be called by issuer or owner.
    function revokeCertificate(bytes32 certificateId) external {
        Certificate storage c = certificates[certificateId];
        require(c.issuedAt != 0, "certificate not found");
        require(msg.sender == c.issuer || msg.sender == owner, "not authorized");
        require(c.status != Status.Revoked, "already revoked");
        c.status = Status.Revoked;
        emit CertificateRevoked(certificateId, msg.sender, block.timestamp);
    }

    /// @notice Get certificate details by certificateId
    function getCertificateById(bytes32 certificateId) external view returns (Certificate memory) {
        require(certificates[certificateId].issuedAt != 0, "certificate not found");
        return certificates[certificateId];
    }

    /// @notice Get certificateId by certificate hash
    function getCertificateIdByHash(bytes32 certHash) external view returns (bytes32) {
        return hashToCertificateId[certHash];
    }

    /// @notice Return all certificateIds issued by an institution
    function getCertificatesByIssuer(address issuer) external view returns (bytes32[] memory) {
        return issuerCertificates[issuer];
    }

    /// @notice Return all certificateIds owned/issued to a student
    function getCertificatesByStudent(address student) external view returns (bytes32[] memory) {
        return studentCertificates[student];
    }

    /// @notice Admin helper to change the InstitutionRegistry address
    function setInstitutionRegistry(address _institutionRegistry) external onlyOwner {
        institutionRegistry = IInstitutionRegistry(_institutionRegistry);
    }
}
