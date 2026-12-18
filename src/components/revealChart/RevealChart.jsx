import React, { useEffect, useRef, useState } from "react";

/* Renders a chart only once it scrolls into view, so its built-in
   animation (bars growing, lines drawing, dots appearing) plays when
   the reader actually sees it. Keeps the chart's height reserved
   before that, so the page does not jump. */
function RevealChart({ height, children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ minHeight: height }}>
      {visible ? children : null}
    </div>
  );
}

export default RevealChart;
