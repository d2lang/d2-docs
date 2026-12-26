import React, { useLayoutEffect, useState } from "react";
import { useHistory } from "@docusaurus/router";
import Content from "@theme-init/DocItem/Content";
import Editor from "../../client";

export default function EditableContent(props) {
  const history = useHistory();
  const [stamp, setStamp] = useState(null);
  useLayoutEffect(() => {
    setStamp(document.querySelector("[data-d2-page]"));
  }, [props.children]);
  return (
    <>
      <Content {...props} />
      {stamp && <Editor key={stamp.dataset.d2Page} stamp={stamp} history={history} />}
    </>
  );
}
