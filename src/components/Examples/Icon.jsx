import React from "react";

const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  right: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  open: "M5 19 19 5M6 5h13v13",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  copy: "M8 8h12v13H8zM4 16H3V3h12v1",
  check: "m4 12 5 5 11-11",
  close: "M5 5l14 14M5 19 19 5",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  undo: "m8 4-5 5 5 5M3 9h11a5 5 0 1 1 0 10H9",
};

export default function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
