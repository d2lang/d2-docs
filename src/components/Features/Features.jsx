import React from "react";

import "./Features.scss";

export const Features = (props) => {
  const renderFeatureImage = (feature) => {
    if (!feature.svg && !feature.src) {
      return null;
    }
    return (
      <div className="Features__Item--Top">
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
              alt={feature.title}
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
          <div
            key={feature.title}
            className="Features__Item"
            onClick={() => {
              if (!feature.href) {
                return;
              }
              window.location.href = feature.href;
            }}
          >
            {renderFeatureImage(feature)}
            <div key={feature.title} className="Features__Item--Bottom">
              {feature.icon && (
                <img
                  className="Features__Item--Icon"
                  src={require("@site/static/features/icons/" + feature.icon).default}
                  alt={feature.title + " icon"}
                  loading="lazy"
                />
              )}
              <span className="Features__Item--Title">{feature.title}</span>
              <span className="Features__Item--Description">{feature.description}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Features;
