// The deck and fixed floors share the same -Z heading. A radial overview
// shows the passenger's position only, since "forward" can be out of plane.
export function playerMarker(x,y,yawRad){
  return `<g transform="translate(${x} ${y})">
    <circle r="14" fill="#ffe3a3" opacity=".19"/>
    <circle r="11" fill="#102133" stroke="#ffbf60" stroke-width="2"/>
    ${yawRad==null?'<circle r="5.5" fill="#ffcb78"/>':
      `<path transform="rotate(${-yawRad*180/Math.PI})" d="M0 -8.5L6 6 0 3.5 -6 6Z" fill="#fff"/>`}
  </g>`;
}
