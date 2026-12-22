import React, { useEffect } from "react";
import Link from "@docusaurus/Link";
import { useHistory, useLocation } from "@docusaurus/router";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Icon from "./Icon";
import { examples, fromFragment, matches } from "./model.cjs";
import styles from "./styles.module.scss";

const topics = [...new Set(examples.map(({ category }) => category))];
const filters = ["All", "Starters", "Projects", ...topics];

function Card({ item }) {
  const { slug, alt, name, summary, category, edit } = item;
  return (
    <li className={styles.card}>
      <div className={styles.thumbnail}>
        <img src={`/img/examples/${slug}.svg`} alt={alt} loading="lazy" />
      </div>
      <div className={styles.caption}>
        <div className={styles.meta}>
          <span data-topic={category}>{category}</span>
          <span>{edit ? "Starter" : "Project"}</span>
        </div>
        <h2>
          <Link to={`/examples/${slug}/`} aria-describedby={`summary-${slug}`}>
            {name} <Icon name="right" />
          </Link>
        </h2>
        <p id={`summary-${slug}`}>{summary}</p>
      </div>
    </li>
  );
}

export default function Gallery() {
  const history = useHistory();
  const location = useLocation();
  const ready = useIsBrowser();
  const params = new URLSearchParams(ready ? location.search : "");
  const category = filters.find((f) => f.toLowerCase() === params.get("topic")) || "All";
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

  const visible = examples.filter((item) => {
    const level = item.edit ? "Starters" : "Projects";
    return (
      (category === "All" || category === item.category || category === level) &&
      matches(item, query)
    );
  });

  return (
    <div className={styles.gallery} data-ready={ready}>
      <div className={styles.intro}>
        <div>
          <h1>D2 diagram examples</h1>
          <p>Choose a diagram to view its source and try it in the Playground.</p>
        </div>
        <label className={styles.search}>
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search examples"
            placeholder="Try “ER diagram” or “Lambda”"
            value={query}
            onChange={(event) => filter(category, event.target.value)}
          />
        </label>
      </div>
      <div className={styles.tools}>
        <div role="group" aria-label="Filter examples" className={styles.filters}>
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === category}
              onClick={() => filter(name, query)}
            >
              {name}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter examples"
          value={category}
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
        <ul className={styles.grid}>
          {visible.map((item) => (
            <Card item={item} key={item.slug} />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <h2>No matching examples</h2>
          <p>Try a shorter search or look in another topic.</p>
          <button
            type="button"
            className={styles.primary}
            onClick={() => filter("All", "")}
          >
            Show all examples
          </button>
        </div>
      )}
      <p className={styles.contribute}>
        Every diagram uses <Link to="/tour/tala/">TALA</Link>.{" "}
        <a href="https://github.com/d2lang/d2-docs/tree/master/ci/examples">
          Contribute an example
        </a>
        . <a href="/examples/NOTICE.txt">Project notices</a>.
      </p>
    </div>
  );
}
