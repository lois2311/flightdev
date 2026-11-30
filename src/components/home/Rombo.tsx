// The Vendra symbol (a diamond split lime / deep lime) built as a CSS 3D octahedron: seen head-on it IS the logo,
// turning it shows the volume. 8 clip-path triangles, no WebGL. Rotation comes from the parent (`.spin` is animated by GSAP).
const A = 120; // half-width of the equator square (px); the parent scales it with CSS
const D = A / Math.SQRT2; // distance from the axis to each face's base edge
const S = Math.hypot(A, D); // slant height of each face (regular octahedron: apex height = A)
const W = A * Math.SQRT2; // base edge length
const TILT = (Math.atan2(D, A) * 180) / Math.PI;

// Face colours per azimuth (front-left, front-right, back-right, back-left); lower faces sit a step darker.
const UP = ['#C8EC83', '#7FB52E', '#5E8A1F', '#9CCB45'];
const DOWN = ['#A9D85E', '#6A9A25', '#4C7318', '#86B53A'];
const AZ = [-45, 45, 135, 225];

export default function Rombo({ className = '' }: { className?: string }) {
  const face = (up: boolean, i: number) => ({
    width: W,
    height: S,
    marginLeft: -W / 2,
    marginTop: up ? -S : 0,
    background: (up ? UP : DOWN)[i],
    clipPath: up ? 'polygon(50% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 50% 100%)',
    transformOrigin: up ? '50% 100%' : '50% 0',
    transform: `rotateY(${AZ[i]}deg) translateZ(${D}px) rotateX(${up ? TILT : -TILT}deg)`,
  });
  return (
    <div aria-hidden="true" className={`[perspective:1100px] ${className}`}>
      <div className="relative [transform:rotateX(-12deg)] [transform-style:preserve-3d]" style={{ width: A * 2, height: A * 2 }}>
        <div data-spin className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          {AZ.map((_, i) => (
            <span key={`u${i}`} className="absolute left-0 top-0 [backface-visibility:hidden]" style={face(true, i)} />
          ))}
          {AZ.map((_, i) => (
            <span key={`d${i}`} className="absolute left-0 top-0 [backface-visibility:hidden]" style={face(false, i)} />
          ))}
        </div>
      </div>
    </div>
  );
}
