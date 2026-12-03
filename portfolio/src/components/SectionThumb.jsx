import React, { useLayoutEffect, useRef } from 'react';

// A live, non-interactive miniature of a page section: the real DOM node is cloned and scaled down.
export default function SectionThumb({ sectionId }) {
  const boxRef = useRef(null);
  const innerRef = useRef(null);

  useLayoutEffect(() => {
    const source = document.getElementById(sectionId);
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!source || !box || !inner) return undefined;

    const width = source.getBoundingClientRect().width || 1;
    const clone = source.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id')); // no duplicate ids on the page
    inner.replaceChildren(clone);
    inner.style.width = `${width}px`;
    inner.style.transform = `scale(${box.clientWidth / width})`;
    return () => inner.replaceChildren();
  }, [sectionId]);

  return (
    <div className="mac-thumb" ref={boxRef} aria-hidden="true" inert="">
      <div className="mac-thumb-inner" ref={innerRef} />
    </div>
  );
}
