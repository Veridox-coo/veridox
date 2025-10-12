// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract InstitutionRegistry {
    struct Institution {
        string name;
        string officialEmail;
        address walletAddress;
        string country;
        string state;
        string city;
        bool isVerified;
        uint256 createdAt;
    }

    address public owner;
    uint256 public institutionCount;

    // institutionId => Institution
    mapping(uint256 => Institution) public institutions;

    // walletAddress => institutionId
    mapping(address => uint256) public walletToInstitution;

    event InstitutionRegistered(
        uint256 indexed institutionId,
        string name,
        address walletAddress,
        string officialEmail,
        string country,
        string state,
        string city
    );

    event InstitutionVerified(uint256 indexed institutionId, address walletAddress);
    event InstitutionUpdated(uint256 indexed institutionId, string name, address walletAddress);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Register a new institution (called after off-chain verification)
    function registerInstitution(
        string memory name,
        string memory officialEmail,
        address walletAddress,
        string memory country,
        string memory state,
        string memory city
    ) external onlyOwner {
        require(walletAddress != address(0), "Invalid address");
        require(walletToInstitution[walletAddress] == 0, "Institution already registered");

        institutionCount += 1;

        institutions[institutionCount] = Institution({
            name: name,
            officialEmail: officialEmail,
            walletAddress: walletAddress,
            country: country,
            state: state,
            city: city,
            isVerified: true,
            createdAt: block.timestamp
        });

        walletToInstitution[walletAddress] = institutionCount;

        emit InstitutionRegistered(
            institutionCount,
            name,
            walletAddress,
            officialEmail,
            country,
            state,
            city
        );

        emit InstitutionVerified(institutionCount, walletAddress);
    }

    /// @notice Update institution details (if needed)
    function updateInstitution(
        uint256 institutionId,
        string memory name,
        string memory officialEmail,
        string memory country,
        string memory state,
        string memory city
    ) external onlyOwner {
        Institution storage inst = institutions[institutionId];
        require(inst.walletAddress != address(0), "Institution not found");

        inst.name = name;
        inst.officialEmail = officialEmail;
        inst.country = country;
        inst.state = state;
        inst.city = city;

        emit InstitutionUpdated(institutionId, inst.name, inst.walletAddress);
    }

    /// @notice Verify if a wallet belongs to a registered institution
    function isInstitutionVerified(address walletAddress) external view returns (bool) {
        uint256 id = walletToInstitution[walletAddress];
        if (id == 0) return false;
        return institutions[id].isVerified;
    }

    /// @notice Fetch institution details by wallet
    function getInstitutionByWallet(address walletAddress)
        external
        view
        returns (Institution memory)
    {
        uint256 id = walletToInstitution[walletAddress];
        require(id != 0, "Institution not found");
        return institutions[id];
    }
}
