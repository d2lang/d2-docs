import React from "react";
import Link from "@docusaurus/Link";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import DocVersionBadge from "@theme-original/DocVersionBadge";
import { docChange, releaseId } from "@site/src/docChange.cjs";

export default function VersionBadge(props) {
  const { metadata } = useDoc();
  const change = docChange(metadata.id);
  if (!change) return <DocVersionBadge {...props} />;

  if (metadata.id === releaseId) {
    return <span data-doc-change={change.label}>{change.description}</span>;
  }
  return (
    <Link to={`/${releaseId}/`} data-doc-change={change.label} title="View release notes">
      {change.description}
    </Link>
  );
}
