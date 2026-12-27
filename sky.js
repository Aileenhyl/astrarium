/*
 * Local tropical geocentric ephemeris. Input is the UTC instant represented by
 * a Date, degrees north and degrees east. Only asc and mc depend on location.
 * Intended for 1900–2050 and rounded display, not precise cusp or event timing.
 *
 * Data and methods:
 * JPL Solar System Dynamics, approximate positions, table 1 (J2000 elements).
 * https://ssd.jpl.nasa.gov/planets/approx_pos.html
 * P. Schlyter, perturbed giants & Pluto in the ecliptic of date.
 * https://stjarnhimlen.se/comp/ppcomp.html
 * J. Meeus, Astronomical Algorithms, 2nd ed., ch. 47, abbreviated lunar series.
 * USNO local sidereal time: https://aa.usno.navy.mil/faq/GAST
 */
(() => {
  'use strict';
  const rad = Math.PI / 180;
  const wrap = angle => ((angle % 360) + 360) % 360;
  const sin = x => Math.sin(x * rad);
  const cos = x => Math.cos(x * rad);
  const bearing = (x, y) => Math.atan2(y, x) / rad;
  const days = 36525;

  // Each pair contains a value and its rate per Julian century. Dimensions
  // are AU, eccentricity, inclination, longitude, perihelion and node.
  const elements = {
    mercury: [.38709927, .00000037, .20563593, .00001906, 7.00497902, -.00594749,
        252.25032350, 149472.67411175, 77.45779628, .16047689, 48.33076593, -.12534081],
    venus: [.72333566, .0000039, .00677672, -.00004107, 3.39467605, -.0007889,
        181.97909950, 58517.81538729, 131.60246718, .00268329, 76.67984255, -.27769418],
    earth: [1.00000261, .00000562, .01671123, -.00004392, -.00001531, -.01294668,
        100.46457166, 35999.37244981, 102.93768193, .32327364, 0, 0],
    mars: [1.52371034, .00001847, .09339410, .00007882, 1.84969142, -.00813131,
        -4.55343205, 19140.30268499, -23.94362959, .44441088, 49.55953891, -.29257343],
    uranus: [19.18916464, -.00196176, .04725744, -.00004397, .77263783, -.00242939,
        313.23810451, 428.48202785, 170.95427630, .40805281, 74.01692503, .04240589],
    neptune: [30.06992276, .00026291, .00859048, .00005105, 1.77004347, .00035372,
        -55.12002969, 218.45945325, 44.96476227, -.32241464, 131.78422574, -.00508664]
  };

  const rotate = (x, y, theta) => [x*cos(theta) - y*sin(theta), y*cos(theta) + x*sin(theta)];
  function orbit(a, e, tilt, node, peri, anomaly) {
    const M = wrap(anomaly) * rad;
    let E = M;
    for (let n = 0; n < 6; n++) {
      const delta = (M + e*Math.sin(E) - E) / (1 - e*Math.cos(E));
      E += delta;
      if (Math.abs(delta) < 1e-11) break;
    }
    const [x, y] = rotate(a*(Math.cos(E)-e), a*Math.sqrt(1-e*e)*Math.sin(E), peri);
    return rotate(x, y*cos(tilt), node);
  }

  function jpl(name, d) {
    const t = d / days;
    const el = elements[name];
    const [a,e,i,L,p,N] = [0,2,4,6,8,10].map(j => el[j]+t*el[j+1]);
    // Precession back to the equinox of the observation.
    return orbit(a, e, i, N + t*(1.39697 + .00031*t), p-N, L-p);
  }

  function giant(name, d) {
    const J = 19.8950 + .0830853001*d;
    const S = 316.9670 + .0334442282*d;
    const resonance = 2*J - 5*S - 67.6;
    if (name === 'jupiter') {
      const correction = -.332*sin(resonance) - .056*sin(2*J-2*S+21) + .042*sin(3*J-5*S+21)
        - .036*sin(J-2*S) + .022*cos(J-S) + .023*sin(2*J-3*S+52) - .016*sin(J-5*S-69);
      return orbit(5.20256, .048498+4.469e-9*d, 1.3030-1.557e-7*d,
        100.4542+2.76854e-5*d + correction, 273.8777+1.64505e-5*d, J);
    }
    const correction = .812*sin(resonance) - .229*cos(2*J-4*S-2) + .119*sin(J-2*S-3)
      + .046*sin(2*J-6*S-69) + .014*sin(J-3*S+32);
    return orbit(9.55475, .055546-9.499e-9*d, 2.4886-1.081e-7*d,
      113.6634+2.3898e-5*d + correction, 339.3939+2.97661e-5*d, S);
  }

  function pluto(d) {
    const p = 238.95 + .003968789*d;
    const delta = 50.03 + .033459652*d - p;
    const series = (a,b) => a.reduce((sum,s,i) => sum + s*sin((i+1)*p) + b[i]*cos((i+1)*p), 0);
    const lon = 238.9508 + .00400703*d + .020*sin(delta) - .010*cos(delta)
      + series([-19.799,.897,.610,-.341,.128,-.038], [19.848,-4.956,1.211,-.190,-.034,.031]);
    const lat = -3.9082 + .011*cos(delta)
      + series([-5.453,3.527,-1.051,.179,.019,-.031], [-14.975,1.673,.328,-.292,.100,-.026]);
    const radius = 40.72 + series([6.68,-1.18,.15], [6.90,-.03,-.14]);
    return rotate(radius*cos(lat), 0, lon);
  }

  function position(name, d) {
    if (name === 'pluto') return pluto(d+1.5);
    if (name === 'jupiter' || name === 'saturn') return giant(name, d+1.5);
    return jpl(name, d);
  }

  // First 39 longitude terms, grouped by power of solar eccentricity.
  function lunar(t) {
    const L = wrap(218.3164477 + t*(481267.88123421 + t*(-.0015786 + t/538841)));
    const D = wrap(297.8501921 + t*(445267.1114034 + t*(-.0018819 + t/545868)));
    const S = wrap(357.5291092 + t*(35999.0502909 - t*.0001536));
    const M = wrap(134.9633964 + t*(477198.8675055 + t*(.0087414 + t/69699)));
    const F = wrap(93.272095 + t*(483202.0175233 + t*(-.0036539 - t/3526000)));
    const e = 1 - t*(.002516 + .0000074*t);
    const a = 2*D-M;
    const b = 2*D-2*F;
    const lon = L
      + 6.288774*sin(M) + 1.274027*sin(a) + .658314*sin(2*D) + .213618*sin(2*M)
      - .114332*sin(2*F) + .058793*sin(a-M) + .053322*sin(2*D+M) - .034720*sin(D)
      + .015327*sin(b) - .012528*sin(M+2*F) + .010980*sin(M-2*F) + .010675*sin(2*D+a)
      + .010034*sin(3*M) + .008548*sin(2*a) - .005163*sin(D-M) + .003994*sin(2*D+2*M)
      + .003861*sin(4*D) + .003665*sin(a-2*M) - .002602*sin(a+2*F) - .002348*sin(D+M)
      - .001773*sin(b+M) - .001595*sin(2*D+2*F) - .00111*sin(2*M+2*F)
      + e*(-.185116*sin(S) + .057066*sin(a-S) + .045758*sin(2*D-S) - .040923*sin(S-M)
        - .030383*sin(S+M) - .007888*sin(a+S) - .006766*sin(2*D+S) + .004987*sin(D+S)
        + .004036*sin(2*D+M-S) - .002689*sin(S-2*M) + .002390*sin(a-S-M)
        - .002120*sin(S+2*M) + .001215*sin(a+2*D-S))
      + e*e*(.002236*sin(2*D-2*S) - .002069*sin(2*S) + .002048*sin(a-2*S))
      + .003958*sin(119.75+131.849*t) + .001962*sin(L-F) + .000318*sin(53.09+479264.29*t);
    const lat = 5.128122*sin(F) + .280602*sin(M+F) + .277693*sin(M-F) + .173237*sin(2*D-F)
      + .055413*sin(a+F) + .046271*sin(a-F) + .032573*sin(2*D+F) + .017198*sin(2*M+F);
    return {lon, lat};
  }

  // Coarse TT−UT, seconds at decade boundaries starting in 1900.
  function offset(t) {
    const seconds = [-3,10,21,24,24,29,33,40,51,57,64,66,69,70,73,76];
    const index = Math.min(15, Math.max(0, 10 + t*10));
    const n = Math.min(14, Math.floor(index));
    return seconds[n] + (index-n)*(seconds[n+1]-seconds[n]);
  }

  function calc(date, lat = 0, lon = 0) {
    const ut = (date.getTime() - Date.UTC(2000,0,1,12)) / 86400000;
    lat = Number(lat);
    lon = Number(lon);
    if (![ut, lat, lon].every(Number.isFinite) || Math.abs(lat) > 90)
      throw new RangeError('日期或经纬度无效');
    const d = ut + offset(ut / days) / 86400;
    const t = d / days;
    const node = 125.04 - .052954*d;
    const nutation = -.004785*sin(node) - .00036*sin(560.94+1.9713*d);
    const obliquity = 23.439291 - .0130042*t + .002556*cos(node);
    const sidereal = wrap(lon + 280.46061837 + 360.98564736629*ut + .000387933*t*t
      + nutation*cos(obliquity));
    const moon = lunar(t);
    const [ex,ey] = jpl('earth',d);
    const sun = bearing(-ex,-ey);
    const out = {
      sun: wrap(sun + nutation - .00569/Math.hypot(ex,ey)),
      moon: wrap(moon.lon + nutation)
    };
    for (const name of ['mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']) {
      const [x0,y0] = position(name,d);
      const delay = Math.hypot(x0-ex,y0-ey) * .00577552;
      const [x,y] = position(name,d-delay);
      const lambda = bearing(x-ex,y-ey);
      out[name] = wrap(lambda + nutation - .00569*cos(lambda-sun));
    }
    // Intersect the horizon and ecliptic. Keep the eastward solution,
    // including where the conventional quadrant flips at polar latitudes.
    const X = -cos(lat)*sin(sidereal)*cos(obliquity) - sin(lat)*sin(obliquity);
    const Y = cos(lat)*cos(sidereal);
    const east = Y*cos(sidereal)*cos(obliquity) - X*sin(sidereal);
    out.asc = wrap(bearing(X,Y) + (east < 0 ? 180 : 0));
    out.mc = wrap(bearing(cos(sidereal)*cos(obliquity), sin(sidereal)));
    out.phase = wrap(out.moon - out.sun);
    const elong = cos(out.phase) * cos(moon.lat);
    const ratio = .00257 / Math.hypot(ex,ey);
    const illumination = (1 + (ratio-elong)/Math.sqrt(1+ratio*ratio-2*ratio*elong))/2;
    out.illum = Math.max(0, Math.min(1, illumination));
    return out;
  }

  window.Sky = Object.freeze({ calc });
})();
