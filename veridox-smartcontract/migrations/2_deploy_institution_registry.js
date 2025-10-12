const InstitutionRegistry = artifacts.require("InstitutionRegistry");

module.exports = async function (deployer, network, accounts) {
  // deploy the contract (no constructor args)
  await deployer.deploy(InstitutionRegistry);

  // grab deployed instance (useful for logging)
  const instance = await InstitutionRegistry.deployed();

  // log address + owner (owner is the deployer because constructor sets owner = msg.sender)
  const owner = await instance.owner();
  console.log("InstitutionRegistry deployed to:", instance.address);
  console.log("Owner (deployer) address:", owner);
};
