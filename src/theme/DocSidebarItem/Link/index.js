import React from "react";
import DocSidebarItemLink from "@theme-original/DocSidebarItem/Link";
import { docChange } from "@site/src/docChange.cjs";

export default function SidebarLink({ item, ...props }) {
  const change = docChange(item.docId);
  if (!change) return <DocSidebarItemLink item={item} {...props} />;

  return (
    <DocSidebarItemLink
      item={item}
      {...props}
      data-doc-change={change.label}
      aria-label={`${item.label}, ${change.description}`}
      title={change.description}
    />
  );
}
