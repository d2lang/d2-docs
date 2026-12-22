import React from "react";

import "./Features.scss";

export const Features = (props) => {
  const renderFeatureImage = (feature) => {
    if (!feature.svg && !feature.src) {
      return null;
    }
    return (
      <div className="Features__Item--Top" aria-hidden="true">
        <div className="Features__Item--ImageContainer">
          {feature.svg && (
            <div
              className="Features__Item--Image"
              dangerouslySetInnerHTML={{ __html: feature.svg }}
            ></div>
          )}
          {feature.src && (
            <img
              className="Features__Item--Image"
              src={feature.src}
              loading="lazy"
              alt=""
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="Features">
      {props.features.map((feature) => {
        return (
          <a key={feature.title} className="Features__Item" href={feature.href}>
            {renderFeatureImage(feature)}
            <div className="Features__Item--Bottom">
              {feature.icon && (
                <img
                  className="Features__Item--Icon"
                  src={require("@site/static/features/icons/" + feature.icon).default}
                  alt=""
                  loading="lazy"
                />
              )}
              <span className="Features__Item--Title">{feature.title}</span>
              <span className="Features__Item--Description">{feature.description}</span>
            </div>
          </a>
        );
      })}
    </div>
  );
};

export default Features;
