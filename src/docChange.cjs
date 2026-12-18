const changes = require("./docChanges.json");

// Replace the lists for the next release. Keys are document IDs, independent
// of display titles, sidebar categories and trailing slashes.
const version = `v${changes.version.replace(/\.0$/, "")}`;
const releaseId = `releases/${changes.version}`;
const descriptions = {
  new: "New",
  updated: "Updated",
  diagrams: "Diagrams updated",
  links: "Links updated",
};

function docChange(id) {
  for (const [group, text] of Object.entries(descriptions)) {
    if (changes[group].includes(id)) {
      return {
        label: group === "new" ? "New" : "Updated",
        description: `${text} in ${version}`,
      };
    }
  }
  return null;
}

module.exports = { docChange, releaseId };
