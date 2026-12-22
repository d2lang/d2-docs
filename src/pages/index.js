import React from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";

import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";

import "./Directory.scss";

import GetInvolved from "@site/src/components/Directory/GetInvolved/GetInvolved";
import FeatureHighlights from "@site/src/components/Directory/FeatureHighlights";
import MoreFeatures from "@site/src/components/Directory/MoreFeatures";
import D2CodeBlock from "@theme/CodeBlock";
import Example from "@site/static/img/generated/terminal-theme.svg?inline";
import ExampleCode from "@site/static/bespoke-d2/terminal-theme.d2";

export default function Home() {
  const context = useDocusaurusContext();
  const { siteConfig = {} } = context;

  const renderDirectoryBanner = () => {
    return (
      <div className="Directory__Banner">
        <img
          className="Directory__Banner--Circles"
          src="/img/directory/circles.svg"
          alt=""
        />
        <img className="Directory__Banner--Icon" src="/img/d2_graphic.svg" alt="" />
        <h1>D2: Declarative Diagramming</h1>
        <p>A modern language that turns text to diagrams</p>
        <Link className="Directory__Banner--Button" to="/tour/intro/">
          Explore docs
        </Link>
      </div>
    );
  };

  const renderExample = () => {
    return (
      <div className="Directory__Example">
        <div className="Directory__Example--Left">
          <div>
            Create beautiful diagrams in minutes. Simple syntax. Endlessly customizable.
            D2 is the fastest and easiest way to get a mental model from your head onto
            the screen, then make edits with your team.
          </div>
          <D2CodeBlock
            className="language-d2"
            containerClassName="Directory__Example--Code"
          >
            {ExampleCode}
          </D2CodeBlock>
        </div>
        <div
          className="Directory__Example--Right"
          dangerouslySetInnerHTML={{ __html: Example }}
        ></div>
      </div>
    );
  };

  return (
    <Layout
      title="Home"
      description={siteConfig.tagline}
      keywords={siteConfig.customFields.keywords}
      metaImage={useBaseUrl("img/opengraph.png")}
    >
      <main className="Directory">
        {renderDirectoryBanner()}
        {renderExample()}
        <h2>Feature highlights</h2>
        <FeatureHighlights />
        <h2>More features</h2>
        <MoreFeatures />
        <h2>Get involved</h2>
        <GetInvolved />
      </main>
    </Layout>
  );
}
