import React, { useState, useEffect } from "react";
import CodeBlock from "@theme/CodeBlock";
import playgroundURL from "@site/src/playground.cjs";
import ExternalLink from "@site/static/icons/externallink.svg";
import "./styles.css";

const ExampleModal = ({ isOpen, onClose, title, svgContent, code, layout }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isFullscreen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    // Close on mousedown or touchstart, but only if target is the overlay itself
    if (
      (e.type === "mousedown" || e.type === "touchstart") &&
      e.target === e.currentTarget
    ) {
      onClose();
    }
  };

  return (
    <div
      className="example-modal-overlay"
      onMouseDown={handleOverlayClick}
      onTouchStart={handleOverlayClick}
    >
      <div className="example-modal-content">
        <div className="example-modal-header">
          <div className="example-modal-header-content">
            <h2>{title}</h2>
            <a
              className="example-modal-playground"
              href={playgroundURL(code, layout)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Playground
            </a>
          </div>
          <button className="example-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="example-modal-body">
          <div className="example-modal-section">
            <div className="example-modal-svg-container">
              <div
                className="embedSVG"
                dangerouslySetInnerHTML={{ __html: svgContent }}
                onClick={() => setIsFullscreen(true)}
                style={{ cursor: "zoom-in" }}
                title="Click to view fullscreen"
              ></div>
            </div>
          </div>
          <div className="example-modal-section">
            <CodeBlock className="language-d2" hidePlaygroundLink={true}>
              {code}
            </CodeBlock>
          </div>
        </div>

        {isFullscreen && (
          <div
            className="example-modal-fullscreen-overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setIsFullscreen(false);
              }
            }}
            onTouchStart={(e) => {
              if (e.target === e.currentTarget) {
                setIsFullscreen(false);
              }
            }}
          >
            <div className="example-modal-fullscreen-content">
              <button
                className="example-modal-fullscreen-close"
                onClick={() => setIsFullscreen(false)}
              >
                ×
              </button>
              <div
                className="embedSVG"
                dangerouslySetInnerHTML={{ __html: svgContent }}
              ></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExampleModal;
