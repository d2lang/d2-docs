import Link from "@docusaurus/Link";
import React, { useEffect } from "react";
import { useHistory, useLocation } from "@docusaurus/router";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Ascii, { asciiText } from "./Ascii";
import Icon from "./Icon";
import { examples, fromFragment, matches } from "./model.cjs";
import styles from "./styles.module.scss";

const filters = [
  ...new Set(["All", "Large", ...examples.flatMap((item) => item.topics)]),
];

function Card({ item: { slug, name, alt, render } }) {
  return (
    <li className={styles.card}>
      <Link to={`/examples/${slug}/`} aria-describedby={`preview-${slug}`}>
        <div
          id={`preview-${slug}`}
          aria-hidden="true"
          className={styles.thumbnail}
          style={{ "--diagram-bg": render?.background }}
        >
          {render?.ascii ? (
            <Ascii text={asciiText(slug)} alt={alt} />
          ) : (
            <img src={`/img/examples/${slug}.svg`} alt={alt} loading="lazy" />
          )}
        </div>
        <h2>{name}</h2>
      </Link>
    </li>
  );
}

export default function Gallery() {
  const history = useHistory();
  const location = useLocation();
  const ready = useIsBrowser();
  const params = new URLSearchParams(ready ? location.search : "");
  const selectedTopic =
    filters.find((f) => f.toLowerCase() === params.get("topic")) || "All";
  const query = params.get("q") || "";

  // Docusaurus forwards the fragment from legacy gallery links to this page.
  useEffect(() => {
    const project = fromFragment(location.hash);
    if (project) history.replace(`/examples/${project.slug}/`);
  }, [history, location.hash]);

  function filter(topic, search) {
    const next = new URLSearchParams(location.search);
    if (topic === "All") next.delete("topic");
    else next.set("topic", topic.toLowerCase());
    if (search) next.set("q", search);
    else next.delete("q");
    history.replace({ pathname: location.pathname, search: next.toString() });
  }

  const visible = examples.filter((item) => matches(item, query, selectedTopic));

  return (
    <div className={styles.gallery} data-ready={ready}>
      <div className={styles.intro}>
        <h1>Examples</h1>
        <label className={styles.search}>
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search examples"
            placeholder="Search examples"
            value={query}
            onChange={(event) => filter(selectedTopic, event.target.value)}
          />
        </label>
      </div>
      <div className={styles.tools}>
        <div role="group" aria-label="Filter examples" className={styles.filters}>
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === selectedTopic}
              onClick={() => filter(name, query)}
            >
              {name}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter examples"
          value={selectedTopic}
          onChange={(e) => filter(e.target.value, query)}
        >
          {filters.map((name) => (
            <option key={name} value={name}>
              {name === "All" ? "All examples" : name}
            </option>
          ))}
        </select>
        <span role="status">
          {visible.length} {visible.length === 1 ? "example" : "examples"}
        </span>
      </div>
      {visible.length ? (
        <ul
          className={styles.grid}
          data-large={visible.every((item) => item.topics.includes("Large"))}
        >
          {visible.map((item) => (
            <Card item={item} key={item.slug} />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <h2>No matching examples</h2>
          <button
            type="button"
            className={styles.primary}
            onClick={() => filter("All", "")}
          >
            Show all examples
          </button>
        </div>
      )}
    </div>
  );
}
