// ../_base-svgpath/node_modules/@thednp/dommatrix/dist/dommatrix.mjs
var version = "3.1.4";
var JSON_KEYS = Object.keys({
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
  m11: 1,
  m12: 0,
  m13: 0,
  m14: 0,
  m21: 0,
  m22: 1,
  m23: 0,
  m24: 0,
  m31: 0,
  m32: 0,
  m33: 1,
  m34: 0,
  m41: 0,
  m42: 0,
  m43: 0,
  m44: 1,
  is2D: true,
  isIdentity: true
});
var isCompatibleArray = (array) => {
  return (array instanceof Float64Array || array instanceof Float32Array || Array.isArray(array) && array.every((x) => typeof x === "number")) && [6, 16].some((x) => array.length === x);
};
var isCompatibleObject = (object) => {
  return typeof DOMMatrix !== "undefined" && object instanceof DOMMatrix || object instanceof CSSMatrix || typeof object === "object" && JSON_KEYS.every((k) => object && k in object);
};
var fromArray = (array, target) => {
  if (!isCompatibleArray(array)) throw TypeError(`CSSMatrix: "${Array.from(array).join(",")}" must be an array with 6/16 numbers.`);
  if (array.length === 16) {
    const [m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44] = array;
    return writeValues(target ?? new CSSMatrix(), m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44);
  }
  const [M11, M12, M21, M22, M41, M42] = array;
  return writeValues(target ?? new CSSMatrix(), M11, M12, 0, 0, M21, M22, 0, 0, 0, 0, 1, 0, M41, M42, 0, 1);
};
var writeValues = (target, m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44) => {
  target.m11 = m11;
  target.a = m11;
  target.m21 = m21;
  target.c = m21;
  target.m31 = m31;
  target.m41 = m41;
  target.e = m41;
  target.m12 = m12;
  target.b = m12;
  target.m22 = m22;
  target.d = m22;
  target.m32 = m32;
  target.m42 = m42;
  target.f = m42;
  target.m13 = m13;
  target.m23 = m23;
  target.m33 = m33;
  target.m43 = m43;
  target.m14 = m14;
  target.m24 = m24;
  target.m34 = m34;
  target.m44 = m44;
  return target;
};
var fromValues = (m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44) => {
  return writeValues(new CSSMatrix(), m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44);
};
var fromMatrix = (m, target) => {
  if (isCompatibleObject(m)) return writeValues(target ?? new CSSMatrix(), m.m11, m.m12, m.m13, m.m14, m.m21, m.m22, m.m23, m.m24, m.m31, m.m32, m.m33, m.m34, m.m41, m.m42, m.m43, m.m44);
  throw TypeError(`CSSMatrix: "${JSON.stringify(m)}" is not a DOMMatrix / CSSMatrix / JSON compatible object.`);
};
var angleUnits = {
  deg: 1,
  grad: 360 / 400,
  rad: 180 / Math.PI,
  turn: 360
};
var parseComponent = (raw) => {
  const match = /^(.*?)(deg|grad|rad|turn)$/i.exec(raw);
  if (!match) return parseFloat(raw);
  const value = parseFloat(match[1]);
  return Number.isNaN(value) ? NaN : value * angleUnits[match[2].toLowerCase()];
};
var isNumber = (value) => typeof value === "number" && !Number.isNaN(value);
var fromString = (source) => {
  if (typeof source !== "string") throw TypeError(`CSSMatrix: "${JSON.stringify(source)}" is not a string.`);
  const str = String(source).replace(/\s/g, "");
  const m = new CSSMatrix();
  const invalidStringError = `CSSMatrix: invalid transform string "${source}"`;
  const transformFn = /([\w-]+)\(([^)]*)\)/g;
  let consumed = 0;
  let match;
  while (match = transformFn.exec(str)) {
    const prop = match[1];
    const value = match[2];
    consumed += match[0].length;
    if (!value) throw TypeError(invalidStringError);
    const components = value.split(",").map(parseComponent);
    const [x, y, z, a] = components;
    const xyz = [
      x,
      y,
      z
    ];
    const xyza = [
      x,
      y,
      z,
      a
    ];
    if (prop === "perspective" && isNumber(x) && [y, z].every((n) => n === void 0)) {
      if (x < 0) throw TypeError(invalidStringError);
      m.m34 = -1 / Math.max(x, 1);
    } else if (prop.includes("matrix") && [6, 16].includes(components.length) && components.every((n) => !Number.isNaN(+n))) {
      const values = components.map((n) => Math.abs(n) < 1e-6 ? 0 : n);
      m.multiplySelf(fromArray(values));
    } else if (prop === "translate3d" && xyz.every(isNumber)) m.translateSelf(x, y, z);
    else if (prop === "translate" && isNumber(x) && (y === void 0 || isNumber(y)) && z === void 0) m.translateSelf(x, y ?? 0, 0);
    else if (prop === "rotate3d" && xyza.every(isNumber)) m.rotateAxisAngleSelf(x, y, z, a);
    else if (prop === "rotate" && isNumber(x) && [y, z].every((n) => n === void 0)) m.rotateSelf(0, 0, x);
    else if (prop === "scale3d" && xyz.every(isNumber)) m.scaleSelf(x, y, z);
    else if (prop === "scale" && isNumber(x) && (y === void 0 || isNumber(y)) && z === void 0) m.scaleSelf(x, y ?? x, 1);
    else if (prop === "skew" && isNumber(x) && (y === void 0 || isNumber(y)) && z === void 0) m.skewSelf(x, y ?? 0);
    else if ([
      "translate",
      "rotate",
      "scale",
      "skew"
    ].some((p) => prop.includes(p)) && /[XYZ]/.test(prop) && isNumber(x) && [y, z].every((n) => n === void 0)) {
      if ("skewX" === prop || "skewY" === prop) m["skewX" === prop ? "skewXSelf" : "skewYSelf"](x);
      else {
        const fn = prop.replace(/[XYZ]/, "");
        const axis = prop.replace(fn, "");
        const idx = [
          "X",
          "Y",
          "Z"
        ].indexOf(axis);
        const def = fn === "scale" ? 1 : 0;
        const method = fn + "Self";
        const axeValues = [
          idx === 0 ? x : def,
          idx === 1 ? x : def,
          idx === 2 ? x : def
        ];
        m[method](...axeValues);
      }
    } else throw TypeError(invalidStringError);
  }
  if (consumed !== str.length) throw TypeError(invalidStringError);
  return m;
};
var toArray = (m, is2D) => {
  if (is2D) return [
    m.a,
    m.b,
    m.c,
    m.d,
    m.e,
    m.f
  ];
  return [
    m.m11,
    m.m12,
    m.m13,
    m.m14,
    m.m21,
    m.m22,
    m.m23,
    m.m24,
    m.m31,
    m.m32,
    m.m33,
    m.m34,
    m.m41,
    m.m42,
    m.m43,
    m.m44
  ];
};
var Translate = (x, y, z) => {
  const m = new CSSMatrix();
  m.m41 = x;
  m.e = x;
  m.m42 = y;
  m.f = y;
  m.m43 = z;
  return m;
};
var Rotate = (rx, ry, rz) => {
  const m = new CSSMatrix();
  const degToRad = Math.PI / 180;
  const radX = rx * degToRad;
  const radY = ry * degToRad;
  const radZ = rz * degToRad;
  const cosx = Math.cos(radX);
  const sinx = -Math.sin(radX);
  const cosy = Math.cos(radY);
  const siny = -Math.sin(radY);
  const cosz = Math.cos(radZ);
  const sinz = -Math.sin(radZ);
  const m11 = cosy * cosz;
  const m12 = -cosy * sinz;
  m.m11 = m11;
  m.a = m11;
  m.m12 = m12;
  m.b = m12;
  m.m13 = siny;
  const m21 = sinx * siny * cosz + cosx * sinz;
  m.m21 = m21;
  m.c = m21;
  const m22 = cosx * cosz - sinx * siny * sinz;
  m.m22 = m22;
  m.d = m22;
  m.m23 = -sinx * cosy;
  m.m31 = sinx * sinz - cosx * siny * cosz;
  m.m32 = sinx * cosz + cosx * siny * sinz;
  m.m33 = cosx * cosy;
  return m;
};
var RotateAxisAngle = (x = 0, y = 0, z = 0, alpha = 0) => {
  const m = new CSSMatrix();
  const length = Math.sqrt(x * x + y * y + z * z);
  if (length === 0) return m;
  const X = x / length;
  const Y = y / length;
  const Z = z / length;
  const angle = alpha * (Math.PI / 360);
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const sinA2 = sinA * sinA;
  const x2 = X * X;
  const y2 = Y * Y;
  const z2 = Z * Z;
  const m11 = 1 - 2 * (y2 + z2) * sinA2;
  m.m11 = m11;
  m.a = m11;
  const m12 = 2 * (X * Y * sinA2 + Z * sinA * cosA);
  m.m12 = m12;
  m.b = m12;
  m.m13 = 2 * (X * Z * sinA2 - Y * sinA * cosA);
  const m21 = 2 * (Y * X * sinA2 - Z * sinA * cosA);
  m.m21 = m21;
  m.c = m21;
  const m22 = 1 - 2 * (z2 + x2) * sinA2;
  m.m22 = m22;
  m.d = m22;
  m.m23 = 2 * (Y * Z * sinA2 + X * sinA * cosA);
  m.m31 = 2 * (Z * X * sinA2 + Y * sinA * cosA);
  m.m32 = 2 * (Z * Y * sinA2 - X * sinA * cosA);
  m.m33 = 1 - 2 * (x2 + y2) * sinA2;
  return m;
};
var Scale = (x, y, z) => {
  const m = new CSSMatrix();
  m.m11 = x;
  m.a = x;
  m.m22 = y;
  m.d = y;
  m.m33 = z;
  return m;
};
var Skew = (angleX, angleY) => {
  const m = new CSSMatrix();
  if (angleX) {
    const radX = angleX * Math.PI / 180;
    const tX = Math.tan(radX);
    m.m21 = tX;
    m.c = tX;
  }
  if (angleY) {
    const radY = angleY * Math.PI / 180;
    const tY = Math.tan(radY);
    m.m12 = tY;
    m.b = tY;
  }
  return m;
};
var SkewX = (angle) => {
  return Skew(angle, 0);
};
var SkewY = (angle) => {
  return Skew(0, angle);
};
var multiplyInto = (m1, m2, m) => {
  const m11 = m2.m11 * m1.m11 + m2.m12 * m1.m21 + m2.m13 * m1.m31 + m2.m14 * m1.m41;
  const m12 = m2.m11 * m1.m12 + m2.m12 * m1.m22 + m2.m13 * m1.m32 + m2.m14 * m1.m42;
  const m13 = m2.m11 * m1.m13 + m2.m12 * m1.m23 + m2.m13 * m1.m33 + m2.m14 * m1.m43;
  const m14 = m2.m11 * m1.m14 + m2.m12 * m1.m24 + m2.m13 * m1.m34 + m2.m14 * m1.m44;
  const m21 = m2.m21 * m1.m11 + m2.m22 * m1.m21 + m2.m23 * m1.m31 + m2.m24 * m1.m41;
  const m22 = m2.m21 * m1.m12 + m2.m22 * m1.m22 + m2.m23 * m1.m32 + m2.m24 * m1.m42;
  const m23 = m2.m21 * m1.m13 + m2.m22 * m1.m23 + m2.m23 * m1.m33 + m2.m24 * m1.m43;
  const m24 = m2.m21 * m1.m14 + m2.m22 * m1.m24 + m2.m23 * m1.m34 + m2.m24 * m1.m44;
  const m31 = m2.m31 * m1.m11 + m2.m32 * m1.m21 + m2.m33 * m1.m31 + m2.m34 * m1.m41;
  const m32 = m2.m31 * m1.m12 + m2.m32 * m1.m22 + m2.m33 * m1.m32 + m2.m34 * m1.m42;
  const m33 = m2.m31 * m1.m13 + m2.m32 * m1.m23 + m2.m33 * m1.m33 + m2.m34 * m1.m43;
  const m34 = m2.m31 * m1.m14 + m2.m32 * m1.m24 + m2.m33 * m1.m34 + m2.m34 * m1.m44;
  const m41 = m2.m41 * m1.m11 + m2.m42 * m1.m21 + m2.m43 * m1.m31 + m2.m44 * m1.m41;
  const m42 = m2.m41 * m1.m12 + m2.m42 * m1.m22 + m2.m43 * m1.m32 + m2.m44 * m1.m42;
  const m43 = m2.m41 * m1.m13 + m2.m42 * m1.m23 + m2.m43 * m1.m33 + m2.m44 * m1.m43;
  const m44 = m2.m41 * m1.m14 + m2.m42 * m1.m24 + m2.m43 * m1.m34 + m2.m44 * m1.m44;
  m.m11 = m11;
  m.a = m11;
  m.m21 = m21;
  m.c = m21;
  m.m31 = m31;
  m.m41 = m41;
  m.e = m41;
  m.m12 = m12;
  m.b = m12;
  m.m22 = m22;
  m.d = m22;
  m.m32 = m32;
  m.m42 = m42;
  m.f = m42;
  m.m13 = m13;
  m.m23 = m23;
  m.m33 = m33;
  m.m43 = m43;
  m.m14 = m14;
  m.m24 = m24;
  m.m34 = m34;
  m.m44 = m44;
  return m;
};
var Multiply = (m1, m2) => {
  return multiplyInto(m1, m2, new CSSMatrix());
};
var CSSMatrix = class {
  /** The CSSMatrix version. */
  static version = version;
  /** Returns a new translation matrix. See the `Translate` helper. */
  static Translate = Translate;
  /** Returns a new rotation matrix. See the `Rotate` helper. */
  static Rotate = Rotate;
  /** Returns a new rotation matrix about a vector. See the `RotateAxisAngle` helper. */
  static RotateAxisAngle = RotateAxisAngle;
  /** Returns a new scale matrix. See the `Scale` helper. */
  static Scale = Scale;
  /** Returns a new skew-X matrix. See the `SkewX` helper. */
  static SkewX = SkewX;
  /** Returns a new skew-Y matrix. See the `SkewY` helper. */
  static SkewY = SkewY;
  /** Returns a new skew matrix. See the `Skew` helper. */
  static Skew = Skew;
  /** Returns the multiplication of two matrices. See the `Multiply` helper. */
  static Multiply = Multiply;
  /** Creates a new matrix from an array of 6/16 numbers. See the `fromArray` helper. */
  static fromArray = fromArray;
  /** Creates a new matrix from an existing matrix or a JSON object. See the `fromMatrix` helper. */
  static fromMatrix = fromMatrix;
  /** Creates a new matrix from a CSS transform string. See the `fromString` helper. */
  static fromString = fromString;
  /** Returns an *Array* of 6/16 values from a compatible matrix. See the `toArray` helper. */
  static toArray = toArray;
  /** Checks if a value is a compatible 6/16 number array. See the `isCompatibleArray` helper. */
  static isCompatibleArray = isCompatibleArray;
  /** Checks if a value is a `CSSMatrix` / `DOMMatrix` / `JSONMatrix` object. See the `isCompatibleObject` helper. */
  static isCompatibleObject = isCompatibleObject;
  /**
  * @constructor
  * @param init accepts all parameter configurations:
  * * valid CSS transform string,
  * * CSSMatrix/DOMMatrix instance,
  * * a 6/16 elements *Array*.
  */
  constructor(init) {
    if (init) {
      if (typeof init === "string" && init.length && init !== "none") return fromString(init);
      if (Array.isArray(init) || init instanceof Float64Array || init instanceof Float32Array) return fromArray(init);
      if (typeof init === "object") return fromMatrix(init);
    }
    this.a = 1;
    this.b = 0;
    this.c = 0;
    this.d = 1;
    this.e = 0;
    this.f = 0;
    this.m11 = 1;
    this.m12 = 0;
    this.m13 = 0;
    this.m14 = 0;
    this.m21 = 0;
    this.m22 = 1;
    this.m23 = 0;
    this.m24 = 0;
    this.m31 = 0;
    this.m32 = 0;
    this.m33 = 1;
    this.m34 = 0;
    this.m41 = 0;
    this.m42 = 0;
    this.m43 = 0;
    this.m44 = 1;
    return this;
  }
  /**
  * A `Boolean` whose value is `true` if the matrix is the identity matrix. The identity
  * matrix is one in which every value is 0 except those on the main diagonal from top-left
  * to bottom-right corner (in other words, where the offsets in each direction are equal).
  *
  * @return the current property value
  */
  get isIdentity() {
    return this.m11 === 1 && this.m12 === 0 && this.m13 === 0 && this.m14 === 0 && this.m21 === 0 && this.m22 === 1 && this.m23 === 0 && this.m24 === 0 && this.m31 === 0 && this.m32 === 0 && this.m33 === 1 && this.m34 === 0 && this.m41 === 0 && this.m42 === 0 && this.m43 === 0 && this.m44 === 1;
  }
  /**
  * A `Boolean` flag whose value is `true` if the matrix was initialized as a 2D matrix
  * and `false` if the matrix is 3D.
  *
  * @return the current property value
  */
  get is2D() {
    return this.m31 === 0 && this.m32 === 0 && this.m33 === 1 && this.m34 === 0 && this.m43 === 0 && this.m44 === 1;
  }
  /**
  * The `setMatrixValue` method replaces the existing matrix with one computed
  * in the browser. EG: `matrix(1,0.25,-0.25,1,0,0)`
  *
  * The method accepts any *Array* values, the result of
  * `DOMMatrix` instance method `toFloat64Array()` / `toFloat32Array()` calls
  * or `CSSMatrix` instance method `toArray()`.
  *
  * This method expects valid *matrix()* / *matrix3d()* string values, as well
  * as other transform functions like *translateX(10px)*.
  *
  * The matrix is mutated in place (the same instance is returned), matching
  * the behavior of the native `DOMMatrix.setMatrixValue()`.
  *
  * @param source
  * @return the current matrix instance
  */
  setMatrixValue(source) {
    if (typeof source === "string" && source.length && source !== "none") {
      const m = fromString(source);
      return writeValues(this, m.m11, m.m12, m.m13, m.m14, m.m21, m.m22, m.m23, m.m24, m.m31, m.m32, m.m33, m.m34, m.m41, m.m42, m.m43, m.m44);
    }
    if (Array.isArray(source) || source instanceof Float64Array || source instanceof Float32Array) return fromArray(source, this);
    if (typeof source === "object") return fromMatrix(source, this);
    return this;
  }
  /**
  * Returns a *Float32Array* containing elements which comprise the matrix.
  * The method can return either the 16 elements or the 6 elements
  * depending on the value of the `is2D` parameter.
  *
  * @param is2D *Array* representation of the matrix
  * @return an *Array* representation of the matrix
  */
  toFloat32Array(is2D) {
    return is2D ? new Float32Array([
      this.a,
      this.b,
      this.c,
      this.d,
      this.e,
      this.f
    ]) : new Float32Array([
      this.m11,
      this.m12,
      this.m13,
      this.m14,
      this.m21,
      this.m22,
      this.m23,
      this.m24,
      this.m31,
      this.m32,
      this.m33,
      this.m34,
      this.m41,
      this.m42,
      this.m43,
      this.m44
    ]);
  }
  /**
  * Returns a *Float64Array* containing elements which comprise the matrix.
  * The method can return either the 16 elements or the 6 elements
  * depending on the value of the `is2D` parameter.
  *
  * @param is2D *Array* representation of the matrix
  * @return an *Array* representation of the matrix
  */
  toFloat64Array(is2D) {
    return is2D ? new Float64Array([
      this.a,
      this.b,
      this.c,
      this.d,
      this.e,
      this.f
    ]) : new Float64Array([
      this.m11,
      this.m12,
      this.m13,
      this.m14,
      this.m21,
      this.m22,
      this.m23,
      this.m24,
      this.m31,
      this.m32,
      this.m33,
      this.m34,
      this.m41,
      this.m42,
      this.m43,
      this.m44
    ]);
  }
  /**
  * Creates and returns a string representation of the matrix in `CSS` matrix syntax,
  * using the appropriate `CSS` matrix notation.
  *
  * matrix3d *matrix3d(m11, m12, m13, m14, m21, ...)*
  * matrix *matrix(a, b, c, d, e, f)*
  *
  * @return a string representation of the matrix
  */
  toString() {
    const { is2D } = this;
    const values = this.toFloat64Array(is2D).join(", ");
    return `${is2D ? "matrix" : "matrix3d"}(${values})`;
  }
  /**
  * Returns a JSON representation of the `CSSMatrix` instance, a standard *Object*
  * that includes `{a,b,c,d,e,f}` and `{m11,m12,m13,..m44}` properties as well
  * as the `is2D` & `isIdentity` properties.
  *
  * The result can also be used as a second parameter for the `fromMatrix` static method
  * to load values into another matrix instance.
  *
  * @return an *Object* with all matrix values.
  */
  toJSON() {
    const { is2D, isIdentity } = this;
    return {
      a: this.a,
      b: this.b,
      c: this.c,
      d: this.d,
      e: this.e,
      f: this.f,
      m11: this.m11,
      m12: this.m12,
      m13: this.m13,
      m14: this.m14,
      m21: this.m21,
      m22: this.m22,
      m23: this.m23,
      m24: this.m24,
      m31: this.m31,
      m32: this.m32,
      m33: this.m33,
      m34: this.m34,
      m41: this.m41,
      m42: this.m42,
      m43: this.m43,
      m44: this.m44,
      is2D,
      isIdentity
    };
  }
  /**
  * The Multiply method returns a new CSSMatrix which is the result of this
  * matrix multiplied by the passed matrix, with the passed matrix to the right.
  * This matrix is not modified.
  *
  * @param m2 CSSMatrix
  * @return The resulted matrix.
  */
  multiply(m2) {
    return Multiply(this, m2);
  }
  /**
  * The translate method returns a new matrix which is this matrix post
  * multiplied by a translation matrix containing the passed values. If the z
  * component is undefined, a 0 value is used in its place. This matrix is not
  * modified.
  *
  * @param x X component of the translation value.
  * @param y Y component of the translation value.
  * @param z Z component of the translation value.
  * @return The resulted matrix
  */
  translate(x, y, z) {
    const ty = y ?? 0;
    const tz = z ?? 0;
    const { m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44 } = this;
    const n41 = x * m11 + ty * m21 + tz * m31 + m41;
    const n42 = x * m12 + ty * m22 + tz * m32 + m42;
    const n43 = x * m13 + ty * m23 + tz * m33 + m43;
    const n44 = x * m14 + ty * m24 + tz * m34 + m44;
    return fromValues(m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, n41, n42, n43, n44);
  }
  /**
  * The scale method returns a new matrix which is this matrix post multiplied by
  * a scale matrix containing the passed values. If the z component is undefined,
  * a 1 value is used in its place. If the y component is undefined, the x
  * component value is used in its place. This matrix is not modified.
  *
  * @param x The X component of the scale value.
  * @param y The Y component of the scale value.
  * @param z The Z component of the scale value.
  * @return The resulted matrix
  */
  scale(x, y, z) {
    const sy = y ?? x;
    const sz = z ?? 1;
    const { m41, m42, m43, m44 } = this;
    return fromValues(this.m11 * x, this.m12 * x, this.m13 * x, this.m14 * x, this.m21 * sy, this.m22 * sy, this.m23 * sy, this.m24 * sy, this.m31 * sz, this.m32 * sz, this.m33 * sz, this.m34 * sz, m41, m42, m43, m44);
  }
  /**
  * The rotate method returns a new matrix which is this matrix post multiplied
  * by each of 3 rotation matrices about the major axes, first X, then Y, then Z.
  * If the y and z components are undefined, the x value is used to rotate the
  * object about the z axis, as though the vector (0,0,x) were passed. All
  * rotation values are in degrees. This matrix is not modified.
  *
  * @param rx The X component of the rotation, or Z if Y and Z are null.
  * @param ry The (optional) Y component of the rotation value.
  * @param rz The (optional) Z component of the rotation value.
  * @return The resulted matrix
  */
  rotate(rx, ry, rz) {
    let RX = rx;
    let RY = ry || 0;
    let RZ = rz || 0;
    if (typeof rx === "number" && typeof ry === "undefined" && typeof rz === "undefined") {
      RZ = RX;
      RX = 0;
      RY = 0;
    }
    return this.multiply(Rotate(RX, RY, RZ));
  }
  /**
  * The rotateAxisAngle method returns a new matrix which is this matrix post
  * multiplied by a rotation matrix with the given axis and `angle`. The right-hand
  * rule is used to determine the direction of rotation. All rotation values are
  * in degrees. This matrix is not modified.
  *
  * @param x The X component of the axis vector.
  * @param y The Y component of the axis vector.
  * @param z The Z component of the axis vector.
  * @param angle The angle of rotation about the axis vector, in degrees.
  * @return The resulted matrix
  */
  rotateAxisAngle(x = 0, y = 0, z = 0, angle = 0) {
    if ([
      x,
      y,
      z,
      angle
    ].some((n) => !Number.isFinite(n))) throw new TypeError("CSSMatrix: expecting 4 values");
    if (Math.sqrt(x * x + y * y + z * z) === 0) return fromMatrix(this);
    return this.multiply(RotateAxisAngle(x, y, z, angle));
  }
  /**
  * Specifies a skew transformation along the `x-axis` by the given angle.
  * This matrix is not modified.
  *
  * @param angle The angle amount in degrees to skew.
  * @return The resulted matrix
  */
  skewX(angle) {
    return this.skew(angle, 0);
  }
  /**
  * Specifies a skew transformation along the `y-axis` by the given angle.
  * This matrix is not modified.
  *
  * @param angle The angle amount in degrees to skew.
  * @return The resulted matrix
  */
  skewY(angle) {
    return this.skew(0, angle);
  }
  /**
  * Specifies a skew transformation along both the `x-axis` and `y-axis`.
  * This matrix is not modified.
  *
  * @param angleX The X-angle amount in degrees to skew.
  * @param angleY The angle amount in degrees to skew.
  * @return The resulted matrix
  */
  skew(angleX, angleY) {
    const tX = angleX ? Math.tan(angleX * Math.PI / 180) : 0;
    const tY = angleY ? Math.tan(angleY * Math.PI / 180) : 0;
    const { m11, m12, m13, m14, m21, m22, m23, m24 } = this;
    return fromValues(m11 + tY * m21, m12 + tY * m22, m13 + tY * m23, m14 + tY * m24, tX * m11 + m21, tX * m12 + m22, tX * m13 + m23, tX * m14 + m24, this.m31, this.m32, this.m33, this.m34, this.m41, this.m42, this.m43, this.m44);
  }
  /**
  * Modifies the current matrix by post-multiplying it with another matrix.
  * This is the mutable version of multiply().
  *
  * @param m2 The matrix to multiply with
  * @return this matrix (modified)
  */
  multiplySelf(m2) {
    multiplyInto(this, m2, this);
    return this;
  }
  /**
  * Modifies the current matrix by post-multiplying it with a translation matrix.
  * This is the mutable version of translate().
  *
  * @param x X component of the translation value.
  * @param y Y component of the translation value.
  * @param z Z component of the translation value.
  * @return this matrix (modified)
  */
  translateSelf(x, y, z) {
    const ty = y ?? 0;
    const tz = z ?? 0;
    const { m11, m12, m13, m14, m21, m22, m23, m24, m31, m32, m33, m34, m41, m42, m43, m44 } = this;
    const n41 = x * m11 + ty * m21 + tz * m31 + m41;
    const n42 = x * m12 + ty * m22 + tz * m32 + m42;
    const n43 = x * m13 + ty * m23 + tz * m33 + m43;
    const n44 = x * m14 + ty * m24 + tz * m34 + m44;
    this.m41 = n41;
    this.e = n41;
    this.m42 = n42;
    this.f = n42;
    this.m43 = n43;
    this.m44 = n44;
    return this;
  }
  /**
  * Modifies the current matrix by post-multiplying it with a scale matrix.
  * This is the mutable version of scale().
  *
  * @param x The X component of the scale value.
  * @param y The Y component of the scale value.
  * @param z The Z component of the scale value.
  * @return this matrix (modified)
  */
  scaleSelf(x, y, z) {
    const sy = y ?? x;
    const sz = z ?? 1;
    this.m11 *= x;
    this.a *= x;
    this.m12 *= x;
    this.b *= x;
    this.m13 *= x;
    this.m14 *= x;
    this.m21 *= sy;
    this.c *= sy;
    this.m22 *= sy;
    this.d *= sy;
    this.m23 *= sy;
    this.m24 *= sy;
    this.m31 *= sz;
    this.m32 *= sz;
    this.m33 *= sz;
    this.m34 *= sz;
    return this;
  }
  /**
  * Modifies the current matrix by post-multiplying it with a rotation matrix.
  * This is the mutable version of rotate().
  *
  * @param rx The X component of the rotation, or Z if Y and Z are null.
  * @param ry The (optional) Y component of the rotation value.
  * @param rz The (optional) Z component of the rotation value.
  * @return this matrix (modified)
  */
  rotateSelf(rx, ry, rz) {
    let RX = rx;
    let RY = ry || 0;
    let RZ = rz || 0;
    if (typeof rx === "number" && typeof ry === "undefined" && typeof rz === "undefined") {
      RZ = RX;
      RX = 0;
      RY = 0;
    }
    return this.multiplySelf(Rotate(RX, RY, RZ));
  }
  /**
  * Modifies the current matrix by post-multiplying it with a rotation matrix
  * with the given axis and angle.
  * This is the mutable version of rotateAxisAngle().
  *
  * @param x The X component of the axis vector.
  * @param y The Y component of the axis vector.
  * @param z The Z component of the axis vector.
  * @param angle The angle of rotation about the axis vector, in degrees.
  * @return this matrix (modified)
  */
  rotateAxisAngleSelf(x = 0, y = 0, z = 0, angle = 0) {
    if ([
      x,
      y,
      z,
      angle
    ].some((n) => !Number.isFinite(n))) throw new TypeError("CSSMatrix: expecting 4 values");
    if (Math.sqrt(x * x + y * y + z * z) === 0) return this;
    return this.multiplySelf(RotateAxisAngle(x, y, z, angle));
  }
  /**
  * Modifies the current matrix by post-multiplying it with a skewX matrix.
  * This is the mutable version of skewX().
  *
  * @param angle The angle amount in degrees to skew.
  * @return this matrix (modified)
  */
  skewXSelf(angle) {
    return this.skewSelf(angle, 0);
  }
  /**
  * Modifies the current matrix by post-multiplying it with a skewY matrix.
  * This is the mutable version of skewY().
  *
  * @param angle The angle amount in degrees to skew.
  * @return this matrix (modified)
  */
  skewYSelf(angle) {
    return this.skewSelf(0, angle);
  }
  /**
  * Modifies the current matrix by post-multiplying it with a skew matrix.
  * This is the mutable version of skew().
  *
  * @param angleX The X-angle amount in degrees to skew.
  * @param angleY The Y-angle amount in degrees to skew.
  * @return this matrix (modified)
  */
  skewSelf(angleX, angleY) {
    const tX = angleX ? Math.tan(angleX * Math.PI / 180) : 0;
    const tY = angleY ? Math.tan(angleY * Math.PI / 180) : 0;
    const { m11, m12, m13, m14, m21, m22, m23, m24 } = this;
    const n11 = m11 + tY * m21;
    const n12 = m12 + tY * m22;
    const n13 = m13 + tY * m23;
    const n14 = m14 + tY * m24;
    const n21 = tX * m11 + m21;
    const n22 = tX * m12 + m22;
    const n23 = tX * m13 + m23;
    const n24 = tX * m14 + m24;
    this.m11 = n11;
    this.a = n11;
    this.m12 = n12;
    this.b = n12;
    this.m13 = n13;
    this.m14 = n14;
    this.m21 = n21;
    this.c = n21;
    this.m22 = n22;
    this.d = n22;
    this.m23 = n23;
    this.m24 = n24;
    return this;
  }
  /**
  * Transforms a specified vector using the matrix, returning a new
  * {x,y,z,w} Tuple *Object* comprising the transformed vector.
  * Neither the matrix nor the original vector are altered.
  *
  * The method is equivalent with `transformPoint()` method
  * of the `DOMMatrix` constructor.
  *
  * @param t Tuple with `{x,y,z,w}` components
  * @return the resulting Tuple
  */
  transformPoint(t) {
    const x = this.m11 * t.x + this.m21 * t.y + this.m31 * t.z + this.m41 * t.w;
    const y = this.m12 * t.x + this.m22 * t.y + this.m32 * t.z + this.m42 * t.w;
    const z = this.m13 * t.x + this.m23 * t.y + this.m33 * t.z + this.m43 * t.w;
    const w = this.m14 * t.x + this.m24 * t.y + this.m34 * t.z + this.m44 * t.w;
    return typeof DOMPoint !== "undefined" && t instanceof DOMPoint ? new DOMPoint(x, y, z, w) : {
      x,
      y,
      z,
      w
    };
  }
};

// dist/index.js
var version2 = "2.4.0";
var getLineLength = (x1, y1, x2, y2) => {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
};
var getPointAtLineLength = (x1, y1, x2, y2, distance2) => {
  let point = {
    x: x1,
    y: y1
  };
  if (typeof distance2 === "number") {
    const length = getLineLength(x1, y1, x2, y2);
    if (distance2 <= 0) point = {
      x: x1,
      y: y1
    };
    else if (distance2 >= length) point = {
      x: x2,
      y: y2
    };
    else {
      const ratio = distance2 / length;
      point = {
        x: x1 + (x2 - x1) * ratio,
        y: y1 + (y2 - y1) * ratio
      };
    }
  }
  return point;
};
var getLineBBox = (x1, y1, x2, y2) => {
  const { min, max } = Math;
  return [
    min(x1, x2),
    min(y1, y2),
    max(x1, x2),
    max(y1, y2)
  ];
};
var lineTools = {
  getLineBBox,
  getLineLength,
  getPointAtLineLength
};
var Tvalues = [
  -0.06405689286260563,
  0.06405689286260563,
  -0.1911188674736163,
  0.1911188674736163,
  -0.3150426796961634,
  0.3150426796961634,
  -0.4337935076260451,
  0.4337935076260451,
  -0.5454214713888396,
  0.5454214713888396,
  -0.6480936519369755,
  0.6480936519369755,
  -0.7401241915785544,
  0.7401241915785544,
  -0.820001985973903,
  0.820001985973903,
  -0.8864155270044011,
  0.8864155270044011,
  -0.9382745520027328,
  0.9382745520027328,
  -0.9747285559713095,
  0.9747285559713095,
  -0.9951872199970213,
  0.9951872199970213
];
var Cvalues = [
  0.12793819534675216,
  0.12793819534675216,
  0.1258374563468283,
  0.1258374563468283,
  0.12167047292780339,
  0.12167047292780339,
  0.1155056680537256,
  0.1155056680537256,
  0.10744427011596563,
  0.10744427011596563,
  0.09761865210411388,
  0.09761865210411388,
  0.08619016153195327,
  0.08619016153195327,
  0.0733464814110803,
  0.0733464814110803,
  0.05929858491543678,
  0.05929858491543678,
  0.04427743881741981,
  0.04427743881741981,
  0.028531388628933663,
  0.028531388628933663,
  0.0123412297999872,
  0.0123412297999872
];
var deriveBezier = (points) => {
  const dpoints = [];
  for (let p = points, d = p.length, c = d - 1; d > 1; d -= 1, c -= 1) {
    const list = [];
    for (let j = 0; j < c; j += 1) list.push({
      x: c * (p[j + 1].x - p[j].x),
      y: c * (p[j + 1].y - p[j].y),
      t: 0
    });
    dpoints.push(list);
    p = list;
  }
  return dpoints;
};
var computeBezier = (points, t) => {
  if (t === 0) {
    points[0].t = 0;
    return points[0];
  }
  const order = points.length - 1;
  if (t === 1) {
    points[order].t = 1;
    return points[order];
  }
  const mt = 1 - t;
  let p = points;
  if (order === 0) {
    points[0].t = t;
    return points[0];
  }
  if (order === 1) return {
    x: mt * p[0].x + t * p[1].x,
    y: mt * p[0].y + t * p[1].y,
    t
  };
  const mt2 = mt * mt;
  const t2 = t * t;
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  if (order === 2) {
    p = [
      p[0],
      p[1],
      p[2],
      {
        x: 0,
        y: 0
      }
    ];
    a = mt2;
    b = mt * t * 2;
    c = t2;
  } else if (order === 3) {
    a = mt2 * mt;
    b = mt2 * t * 3;
    c = mt * t2 * 3;
    d = t * t2;
  }
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
    t
  };
};
var calculateBezier = (derivativeFn, t) => {
  const d = derivativeFn(t);
  const l = d.x * d.x + d.y * d.y;
  return Math.sqrt(l);
};
var bezierLength = (derivativeFn) => {
  return bezierLengthAtT(derivativeFn, 1);
};
var bezierLengthAtT = (derivativeFn, t) => {
  const z = t / 2;
  const len = Tvalues.length;
  let sum = 0;
  for (let i = 0, tMid; i < len; i++) {
    tMid = z * Tvalues[i] + z;
    sum += Cvalues[i] * calculateBezier(derivativeFn, tMid);
  }
  return z * sum;
};
var bezierSpeed = (points, t) => {
  const order = points.length - 1;
  const mt = 1 - t;
  if (order === 1) {
    const x = mt * points[0].x + t * points[1].x;
    const y = mt * points[0].y + t * points[1].y;
    return Math.sqrt(x * x + y * y);
  }
  if (order === 2) {
    const mt2 = mt * mt;
    const t2 = t * t;
    const a = mt2;
    const b = mt * t * 2;
    const c = t2;
    const x = a * points[0].x + b * points[1].x + c * points[2].x;
    const y = a * points[0].y + b * points[1].y + c * points[2].y;
    return Math.sqrt(x * x + y * y);
  }
  const d = computeBezier(points, t);
  return Math.sqrt(d.x * d.x + d.y * d.y);
};
var bezierLengthAtPoints = (points, t) => {
  const z = t / 2;
  const len = Tvalues.length;
  let sum = 0;
  for (let i = 0, tMid; i < len; i++) {
    tMid = z * Tvalues[i] + z;
    sum += Cvalues[i] * bezierSpeed(points, tMid);
  }
  return z * sum;
};
var getBezierPoints = (curve) => {
  const points = [];
  for (let idx = 0, len = curve.length, step = 2; idx < len; idx += step) points.push({
    x: curve[idx],
    y: curve[idx + 1]
  });
  return points;
};
var getBezierLengthAtT = (curve, t) => {
  const dpoints = deriveBezier(getBezierPoints(curve));
  return bezierLengthAtPoints(dpoints[0], t);
};
var getTAtBezierLength = (curve, distance2) => {
  const points = deriveBezier(getBezierPoints(curve))[0];
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 25; i += 1) {
    const mid = (lo + hi) / 2;
    if (bezierLengthAtPoints(points, mid) < distance2) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};
var getBezierLength = (curve) => {
  const points = getBezierPoints(curve);
  const dpoints = deriveBezier(points);
  return bezierLengthAtPoints(dpoints[0], 1);
};
var CBEZIER_MINMAX_EPSILON = 1e-8;
var minmaxQ = ([v1, cp, v2]) => {
  const min = Math.min(v1, v2);
  const max = Math.max(v1, v2);
  if (cp >= v1 ? v2 >= cp : v2 <= cp) return [min, max];
  const E = (v1 * v2 - cp * cp) / (v1 - 2 * cp + v2);
  return E < min ? [E, max] : [min, E];
};
var minmaxC = ([v1, cp1, cp2, v2]) => {
  const K = v1 - 3 * cp1 + 3 * cp2 - v2;
  if (Math.abs(K) < 1e-8) {
    if (v1 === v2 && v1 === cp1) return [v1, v2];
    return minmaxQ([
      v1,
      -0.5 * v1 + 1.5 * cp1,
      v1 - 3 * cp1 + 3 * cp2
    ]);
  }
  const T = -v1 * cp2 + v1 * v2 - cp1 * cp2 - cp1 * v2 + cp1 * cp1 + cp2 * cp2;
  if (T <= 0) return [Math.min(v1, v2), Math.max(v1, v2)];
  const S = Math.sqrt(T);
  let min = Math.min(v1, v2);
  let max = Math.max(v1, v2);
  const L = v1 - 2 * cp1 + cp2;
  for (let R = (L + S) / K, i = 1; i <= 2; R = (L - S) / K, i++) if (R > 0 && R < 1) {
    const Q = v1 * (1 - R) * (1 - R) * (1 - R) + cp1 * 3 * (1 - R) * (1 - R) * R + cp2 * 3 * (1 - R) * R * R + v2 * R * R * R;
    if (Q < min) min = Q;
    if (Q > max) max = Q;
  }
  return [min, max];
};
var bezierTools = {
  bezierLength,
  bezierLengthAtT,
  calculateBezier,
  CBEZIER_MINMAX_EPSILON,
  computeBezier,
  Cvalues,
  deriveBezier,
  getBezierLength,
  getBezierLengthAtT,
  getBezierPoints,
  getTAtBezierLength,
  minmaxC,
  minmaxQ,
  Tvalues
};
var arcLengthAtAngle = (rx, ry, theta) => {
  const sign = theta < 0 ? -1 : 1;
  const absTheta = Math.abs(theta);
  const step = Math.PI / 2;
  let total = 0;
  let remaining = absTheta;
  let offset = 0;
  while (remaining > 0) {
    const span = Math.min(step, remaining);
    const z = span / 2;
    let sum = 0;
    for (let i = 0, len = Tvalues.length; i < len; i += 1) {
      const phi = offset + z * Tvalues[i] + z;
      sum += Cvalues[i] * Math.sqrt((rx * Math.sin(phi)) ** 2 + (ry * Math.cos(phi)) ** 2);
    }
    total += z * sum;
    offset += span;
    remaining -= span;
  }
  return sign * total;
};
var arcLengthBetween = (rx, ry, from, to) => {
  return arcLengthAtAngle(rx, ry, to) - arcLengthAtAngle(rx, ry, from);
};
var arcLength = (rx, ry, theta) => {
  return Math.abs(arcLengthAtAngle(rx, ry, theta));
};
var arcPoint = (cx, cy, rx, ry, alpha, theta) => {
  const { sin, cos } = Math;
  const cosA = cos(alpha);
  const sinA = sin(alpha);
  const x = rx * cos(theta);
  const y = ry * sin(theta);
  return [cx + cosA * x - sinA * y, cy + sinA * x + cosA * y];
};
var angleBetween = (v0, v1) => {
  const { x: v0x, y: v0y } = v0;
  const { x: v1x, y: v1y } = v1;
  const p = v0x * v1x + v0y * v1y;
  const n = Math.sqrt((v0x ** 2 + v0y ** 2) * (v1x ** 2 + v1y ** 2));
  return (v0x * v1y - v0y * v1x < 0 ? -1 : 1) * Math.acos(Math.min(1, Math.max(-1, p / n)));
};
var getArcProps = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { abs, sin, cos, sqrt, PI } = Math;
  let rx = abs(RX);
  let ry = abs(RY);
  const xRotRad = (angle % 360 + 360) % 360 * (PI / 180);
  if (x1 === x && y1 === y) return {
    rx,
    ry,
    startAngle: 0,
    endAngle: 0,
    center: {
      x,
      y
    }
  };
  if (rx === 0 || ry === 0) return {
    rx,
    ry,
    startAngle: 0,
    endAngle: 0,
    center: {
      x: (x + x1) / 2,
      y: (y + y1) / 2
    }
  };
  const dx = (x1 - x) / 2;
  const dy = (y1 - y) / 2;
  const transformedPoint = {
    x: cos(xRotRad) * dx + sin(xRotRad) * dy,
    y: -sin(xRotRad) * dx + cos(xRotRad) * dy
  };
  const radiiCheck = transformedPoint.x ** 2 / rx ** 2 + transformedPoint.y ** 2 / ry ** 2;
  if (radiiCheck > 1) {
    rx *= sqrt(radiiCheck);
    ry *= sqrt(radiiCheck);
  }
  let cRadicand = (rx ** 2 * ry ** 2 - rx ** 2 * transformedPoint.y ** 2 - ry ** 2 * transformedPoint.x ** 2) / (rx ** 2 * transformedPoint.y ** 2 + ry ** 2 * transformedPoint.x ** 2);
  cRadicand = cRadicand < 0 ? 0 : cRadicand;
  const cCoef = (LAF !== SF ? 1 : -1) * sqrt(cRadicand);
  const transformedCenter = {
    x: cCoef * (rx * transformedPoint.y / ry),
    y: cCoef * (-(ry * transformedPoint.x) / rx)
  };
  const center = {
    x: cos(xRotRad) * transformedCenter.x - sin(xRotRad) * transformedCenter.y + (x1 + x) / 2,
    y: sin(xRotRad) * transformedCenter.x + cos(xRotRad) * transformedCenter.y + (y1 + y) / 2
  };
  const startVector = {
    x: (transformedPoint.x - transformedCenter.x) / rx,
    y: (transformedPoint.y - transformedCenter.y) / ry
  };
  const startAngle = angleBetween({
    x: 1,
    y: 0
  }, startVector);
  const endVector = {
    x: (-transformedPoint.x - transformedCenter.x) / rx,
    y: (-transformedPoint.y - transformedCenter.y) / ry
  };
  let sweepAngle = angleBetween(startVector, endVector);
  if (!SF && sweepAngle > 0) sweepAngle -= 2 * PI;
  else if (SF && sweepAngle < 0) sweepAngle += 2 * PI;
  sweepAngle %= 2 * PI;
  return {
    center,
    startAngle,
    endAngle: startAngle + sweepAngle,
    rx,
    ry
  };
};
var getArcLength = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { abs } = Math;
  if (RX === 0 || RY === 0) return abs(Math.sqrt((x - x1) ** 2 + (y - y1) ** 2));
  const { rx, ry, startAngle, endAngle } = getArcProps(x1, y1, RX, RY, angle, LAF, SF, x, y);
  return Math.abs(arcLengthBetween(rx, ry, startAngle, endAngle));
};
var getPointAtArcLength = (x1, y1, RX, RY, angle, LAF, SF, x, y, distance2) => {
  let point = {
    x: x1,
    y: y1
  };
  const { center, rx, ry, startAngle, endAngle } = getArcProps(x1, y1, RX, RY, angle, LAF, SF, x, y);
  if (typeof distance2 === "number") {
    const sweepAngle = endAngle - startAngle;
    const length = Math.abs(arcLengthBetween(rx, ry, startAngle, endAngle));
    if (rx === 0 || ry === 0) return getPointAtLineLength(x1, y1, x, y, distance2);
    if (distance2 <= 0) point = {
      x: x1,
      y: y1
    };
    else if (distance2 >= length) point = {
      x,
      y
    };
    else {
      const { PI, cos, sin } = Math;
      const xRotRad = (angle % 360 + 360) % 360 * (PI / 180);
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 25; i += 1) {
        const mid = (lo + hi) / 2;
        if (Math.abs(arcLengthBetween(rx, ry, startAngle, startAngle + sweepAngle * mid)) < distance2) lo = mid;
        else hi = mid;
      }
      const alpha = startAngle + sweepAngle * ((lo + hi) / 2);
      const ellipseComponentX = rx * cos(alpha);
      const ellipseComponentY = ry * sin(alpha);
      point = {
        x: cos(xRotRad) * ellipseComponentX - sin(xRotRad) * ellipseComponentY + center.x,
        y: sin(xRotRad) * ellipseComponentX + cos(xRotRad) * ellipseComponentY + center.y
      };
    }
  }
  return point;
};
var getArcBBox = (x1, y1, RX, RY, angle, LAF, SF, x, y) => {
  const { min, max, tan, atan2, cos, PI } = Math;
  if (x1 === x && y1 === y) return [
    x1,
    y1,
    x,
    y
  ];
  if (RX === 0 || RY === 0) return [
    min(x1, x),
    min(y1, y),
    max(x1, x),
    max(y1, y)
  ];
  const { center, rx, ry, startAngle, endAngle } = getArcProps(x1, y1, RX, RY, angle, LAF, SF, x, y);
  const deltaAngle = endAngle - startAngle;
  const { x: cx, y: cy } = center;
  const alpha = angle * PI / 180;
  const tangent = tan(alpha);
  const theta = atan2(-ry * tangent, rx);
  const angle1 = theta;
  const angle2 = theta + PI;
  const angle3 = atan2(ry, rx * tangent);
  const angle4 = angle3 + PI;
  const flipped = cos(alpha) < 0;
  const rightAngle = flipped ? angle2 : angle1;
  const leftAngle = flipped ? angle1 : angle2;
  const topAngle = flipped ? angle3 : angle4;
  const bottomAngle = flipped ? angle4 : angle3;
  const xArray = [x1, x];
  const yArray = [y1, y];
  const span = Math.abs(deltaAngle);
  const clockwise = deltaAngle >= 0;
  const isOnArc = (extremum) => {
    return (clockwise ? ((extremum - startAngle) % (2 * PI) + 2 * PI) % (2 * PI) : ((startAngle - extremum) % (2 * PI) + 2 * PI) % (2 * PI)) <= span + 1e-9;
  };
  if (isOnArc(rightAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, rightAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(leftAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, leftAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(topAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, topAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  if (isOnArc(bottomAngle)) {
    const p = arcPoint(cx, cy, rx, ry, alpha, bottomAngle);
    xArray.push(p[0]);
    yArray.push(p[1]);
  }
  return [
    min(...xArray),
    min(...yArray),
    max(...xArray),
    max(...yArray)
  ];
};
var getArcExtremaPoints = (x1, y1, RX, RY, angle, LAF, SF, x2, y2) => {
  const { PI, abs, tan, atan2 } = Math;
  const points = [];
  if (RX === 0 || RY === 0 || x1 === x2 && y1 === y2) {
    return points;
  }
  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    x1,
    y1,
    RX,
    RY,
    angle,
    LAF,
    SF,
    x2,
    y2
  );
  const deltaAngle = endAngle - startAngle;
  const span = abs(deltaAngle);
  const clockwise = deltaAngle >= 0;
  const alpha = ((angle % 360) + 360) % 360 * (PI / 180);
  const tangent = tan(alpha);
  const thetaX = atan2(-ry * tangent, rx);
  const thetaY = atan2(ry, rx * tangent);
  const angles = [thetaX, thetaX + PI, thetaY, thetaY + PI];
  const isOnArc = (extremum) => {
    const offset = clockwise ? ((extremum - startAngle) % (2 * PI) + 2 * PI) % (2 * PI) : ((startAngle - extremum) % (2 * PI) + 2 * PI) % (2 * PI);
    return offset > 1e-9 && offset < span - 1e-9;
  };
  const offsets = angles.filter(isOnArc).map((extremum) => {
    const offset = clockwise ? ((extremum - startAngle) % (2 * PI) + 2 * PI) % (2 * PI) : ((startAngle - extremum) % (2 * PI) + 2 * PI) % (2 * PI);
    return { extremum, offset };
  });
  offsets.sort((a, b) => a.offset - b.offset);
  for (const { extremum } of offsets) {
    points.push(arcPoint(center.x, center.y, rx, ry, alpha, extremum));
  }
  return points;
};
var arcTools = {
  angleBetween,
  arcLength,
  arcLengthAtAngle,
  arcLengthBetween,
  arcPoint,
  getArcBBox,
  getArcExtremaPoints,
  getArcLength,
  getArcProps,
  getPointAtArcLength
};
var getPointAtCubicSegmentLength = ([x1, y1, c1x, c1y, c2x, c2y, x2, y2], t) => {
  const t1 = 1 - t;
  return {
    x: t1 ** 3 * x1 + 3 * t1 ** 2 * t * c1x + 3 * t1 * t ** 2 * c2x + t ** 3 * x2,
    y: t1 ** 3 * y1 + 3 * t1 ** 2 * t * c1y + 3 * t1 * t ** 2 * c2y + t ** 3 * y2
  };
};
var getCubicLength = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  return getBezierLength([
    x1,
    y1,
    c1x,
    c1y,
    c2x,
    c2y,
    x2,
    y2
  ]);
};
var getPointAtCubicLength = (x1, y1, c1x, c1y, c2x, c2y, x2, y2, distance2) => {
  const distanceIsNumber = typeof distance2 === "number";
  let point = {
    x: x1,
    y: y1
  };
  if (distanceIsNumber) {
    const coords = [
      x1,
      y1,
      c1x,
      c1y,
      c2x,
      c2y,
      x2,
      y2
    ];
    const currentLength = getBezierLength(coords);
    if (distance2 <= 0) {
    } else if (distance2 >= currentLength) point = {
      x: x2,
      y: y2
    };
    else {
      const t = getTAtBezierLength(coords, distance2);
      point = getPointAtCubicSegmentLength(coords, t);
    }
  }
  return point;
};
var getCubicBBox = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  const cxMinMax = minmaxC([
    x1,
    c1x,
    c2x,
    x2
  ]);
  const cyMinMax = minmaxC([
    y1,
    c1y,
    c2y,
    y2
  ]);
  return [
    cxMinMax[0],
    cyMinMax[0],
    cxMinMax[1],
    cyMinMax[1]
  ];
};
var cubicTools = {
  getCubicBBox,
  getCubicLength,
  getPointAtCubicLength,
  getPointAtCubicSegmentLength
};
var getPointAtQuadSegmentLength = ([x1, y1, cx, cy, x2, y2], t) => {
  const t1 = 1 - t;
  return {
    x: t1 ** 2 * x1 + 2 * t1 * t * cx + t ** 2 * x2,
    y: t1 ** 2 * y1 + 2 * t1 * t * cy + t ** 2 * y2
  };
};
var getQuadLength = (x1, y1, cx, cy, x2, y2) => {
  return getBezierLength([
    x1,
    y1,
    cx,
    cy,
    x2,
    y2
  ]);
};
var getPointAtQuadLength = (x1, y1, cx, cy, x2, y2, distance2) => {
  const distanceIsNumber = typeof distance2 === "number";
  let point = {
    x: x1,
    y: y1
  };
  if (distanceIsNumber) {
    const coords = [
      x1,
      y1,
      cx,
      cy,
      x2,
      y2
    ];
    const currentLength = getBezierLength(coords);
    if (distance2 <= 0) {
    } else if (distance2 >= currentLength) point = {
      x: x2,
      y: y2
    };
    else {
      const t = getTAtBezierLength(coords, distance2);
      point = getPointAtQuadSegmentLength(coords, t);
    }
  }
  return point;
};
var getQuadBBox = (x1, y1, cx, cy, x2, y2) => {
  const cxMinMax = minmaxQ([
    x1,
    cx,
    x2
  ]);
  const cyMinMax = minmaxQ([
    y1,
    cy,
    y2
  ]);
  return [
    cxMinMax[0],
    cyMinMax[0],
    cxMinMax[1],
    cyMinMax[1]
  ];
};
var quadTools = {
  getPointAtQuadLength,
  getPointAtQuadSegmentLength,
  getQuadBBox,
  getQuadLength
};
var distanceSquareRoot = (a, b) => {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
};
var polygonArea = (polygon) => {
  const n = polygon.length;
  let i = -1;
  let a;
  let b = polygon[n - 1];
  let area = 0;
  while (++i < n) {
    a = b;
    b = polygon[i];
    area += a[1] * b[0] - a[0] * b[1];
  }
  return area / 2;
};
var polygonLength = (polygon) => {
  return polygon.reduce((length, point, i) => {
    if (i) return length + distanceSquareRoot(polygon[i - 1], point);
    return 0;
  }, 0);
};
var polygonCentroid = (polygon) => {
  if (polygon.length === 0) return [0, 0];
  let sumX = 0;
  let sumY = 0;
  for (const [x, y] of polygon) {
    sumX += x;
    sumY += y;
  }
  const count = polygon.length;
  return [sumX / count, sumY / count];
};
var polygonTools = {
  polygonArea,
  polygonLength,
  polygonCentroid
};
var midPoint = ([ax, ay], [bx, by], t) => {
  return [ax + (bx - ax) * t, ay + (by - ay) * t];
};
var rotateVector = (x, y, rad) => {
  const { sin, cos } = Math;
  return {
    x: x * cos(rad) - y * sin(rad),
    y: x * sin(rad) + y * cos(rad)
  };
};
var roundTo = (n, round) => {
  const pow = round >= 1 ? 10 ** round : 1;
  return round > 0 ? Math.round(n * pow) / pow : Math.round(n);
};
var defaultOptions = {
  origin: [
    0,
    0,
    0
  ],
  round: 4
};
var paramsCounts = {
  a: 7,
  c: 6,
  h: 1,
  l: 2,
  m: 2,
  r: 4,
  q: 4,
  s: 4,
  t: 2,
  v: 1,
  z: 0
};
var paramsCountsByCode = new Uint8Array(128);
for (const [command, count] of Object.entries(paramsCounts)) {
  const code = command.charCodeAt(0);
  paramsCountsByCode[code] = count;
  paramsCountsByCode[code - 32] = count;
}
var finalizeSegment = (path) => {
  let pathCommand = path.pathValue[path.segmentStart];
  const { data } = path;
  let index = 0;
  let paramCount = paramsCountsByCode[pathCommand.charCodeAt(0) | 32];
  let isMove = pathCommand === "m" || pathCommand === "M";
  while (data.length - index >= paramCount) {
    if (isMove && data.length - index > 2) {
      const segment = new Array(3);
      segment[0] = pathCommand;
      segment[1] = data[index];
      segment[2] = data[index + 1];
      path.segments.push(segment);
      index += 2;
      isMove = false;
      pathCommand = pathCommand === "m" ? "l" : "L";
      paramCount = 2;
    } else {
      const segment = new Array(paramCount + 1);
      segment[0] = pathCommand;
      for (let i = 0; i < paramCount; i += 1) segment[i + 1] = data[index + i];
      path.segments.push(segment);
      index += paramCount;
    }
    if (!paramCount) break;
  }
};
var error = "SVGPathCommanderError";
var scanFlag = (path) => {
  const { index, pathValue } = path;
  const code = pathValue.charCodeAt(index);
  if (code === 48) {
    path.param = 0;
    path.index += 1;
    return;
  }
  if (code === 49) {
    path.param = 1;
    path.index += 1;
    return;
  }
  path.err = `${error}: invalid Arc flag "${pathValue[index]}", expecting 0 or 1 at index ${index}`;
};
var isDigit = (code) => {
  return code >= 48 && code <= 57;
};
var invalidPathValue = "Invalid path value";
var scanParam = (path) => {
  const { max, pathValue, index: start } = path;
  let index = start;
  let hasCeiling = false;
  let hasDecimal = false;
  let hasDot = false;
  let ch;
  if (index >= max) {
    path.err = `${error}: ${invalidPathValue} at index ${index}, "pathValue" is missing param`;
    return;
  }
  ch = pathValue.charCodeAt(index);
  if (ch === 43 || ch === 45) {
    index += 1;
    ch = pathValue.charCodeAt(index);
  }
  if (!isDigit(ch) && ch !== 46) {
    path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" is not a number`;
    return;
  }
  if (ch !== 46) {
    index += 1;
    ch = pathValue.charCodeAt(index);
    while (index < max && isDigit(pathValue.charCodeAt(index))) {
      index += 1;
      hasCeiling = true;
    }
    ch = pathValue.charCodeAt(index);
  }
  if (ch === 46) {
    hasDot = true;
    index += 1;
    while (isDigit(pathValue.charCodeAt(index))) {
      index += 1;
      hasDecimal = true;
    }
    ch = pathValue.charCodeAt(index);
  }
  if (ch === 101 || ch === 69) {
    if (hasDot && !hasCeiling && !hasDecimal) {
      path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" invalid float exponent`;
      return;
    }
    index += 1;
    ch = pathValue.charCodeAt(index);
    if (ch === 43 || ch === 45) index += 1;
    if (index < max && isDigit(pathValue.charCodeAt(index))) while (index < max && isDigit(pathValue.charCodeAt(index))) index += 1;
    else {
      path.err = `${error}: ${invalidPathValue} at index ${index}, "${pathValue[index]}" invalid integer exponent`;
      return;
    }
  }
  path.index = index;
  path.param = scanNumber(pathValue, start, index);
  if (!Number.isFinite(path.param)) path.err = `${error}: ${invalidPathValue} at index ${start}, "${pathValue.slice(start, index)}" is not a finite number`;
};
var scanNumber = (str, start, end) => {
  let i = start;
  let sign = 1;
  let param = 0;
  let decimals = 0;
  let sigDigits = 0;
  let inFraction = false;
  let expSign = 1;
  let exp = 0;
  const ch = str.charCodeAt(i);
  if (ch === 43) i += 1;
  else if (ch === 45) {
    sign = -1;
    i += 1;
  }
  for (; i < end; i += 1) {
    const code = str.charCodeAt(i);
    if (code === 46) inFraction = true;
    else if (code === 101 || code === 69) {
      i += 1;
      const expCode = str.charCodeAt(i);
      if (expCode === 43) i += 1;
      else if (expCode === 45) {
        expSign = -1;
        i += 1;
      }
      for (; i < end; i += 1) exp = exp * 10 + (str.charCodeAt(i) - 48);
    } else {
      const digit = code - 48;
      if (digit !== 0 || param !== 0) sigDigits += 1;
      param = param * 10 + digit;
      if (inFraction) decimals += 1;
    }
  }
  if (sigDigits > 15 || sigDigits === 0) return +str.slice(start, end);
  const scale2 = expSign * exp - decimals;
  if (scale2 > 22 || scale2 < -22) return +str.slice(start, end);
  if (scale2 >= 0) return sign * param * 10 ** scale2;
  return sign * param / 10 ** -scale2;
};
var spaces = /* @__PURE__ */ new Set([
  5760,
  6158,
  8192,
  8193,
  8194,
  8195,
  8196,
  8197,
  8198,
  8199,
  8200,
  8201,
  8202,
  8239,
  8287,
  12288,
  65279,
  10,
  13,
  8232,
  8233,
  32,
  9,
  11,
  12,
  160
]);
var isSpace = (ch) => {
  return spaces.has(ch);
};
var skipSpaces = (path) => {
  const { pathValue, max } = path;
  while (path.index < max && isSpace(pathValue.charCodeAt(path.index))) path.index += 1;
};
var isPathCommand = (code) => {
  switch (code | 32) {
    case 109:
    case 122:
    case 108:
    case 104:
    case 118:
    case 99:
    case 115:
    case 113:
    case 116:
    case 97:
      return true;
    default:
      return false;
  }
};
var isDigitStart = (code) => {
  return isDigit(code) || code === 43 || code === 45 || code === 46;
};
var isArcCommand = (code) => {
  return (code | 32) === 97;
};
var isMoveCommand = (code) => {
  switch (code | 32) {
    case 109:
    case 77:
      return true;
    default:
      return false;
  }
};
var scanSegment = (path) => {
  const { max, pathValue, index, segments } = path;
  const cmdCode = pathValue.charCodeAt(index);
  const reqParams = paramsCountsByCode[cmdCode];
  path.segmentStart = index;
  if (!isPathCommand(cmdCode)) {
    path.err = `${error}: ${invalidPathValue} "${pathValue[index]}" is not a path command at index ${index}`;
    return;
  }
  const lastSegment = segments[segments.length - 1];
  if (!isMoveCommand(cmdCode) && lastSegment?.[0]?.toLocaleLowerCase() === "z") {
    path.err = `${error}: ${invalidPathValue} "${pathValue[index]}" is not a MoveTo path command at index ${index}`;
    return;
  }
  path.index += 1;
  skipSpaces(path);
  path.data = [];
  if (!reqParams) {
    finalizeSegment(path);
    return;
  }
  for (; ; ) {
    for (let i = reqParams; i > 0; i -= 1) {
      if (isArcCommand(cmdCode) && (i === 3 || i === 4)) scanFlag(path);
      else scanParam(path);
      if (path.err.length) return;
      path.data.push(path.param);
      skipSpaces(path);
      if (path.index < max && pathValue.charCodeAt(path.index) === 44) {
        path.index += 1;
        skipSpaces(path);
      }
    }
    if (path.index >= path.max) break;
    if (!isDigitStart(pathValue.charCodeAt(path.index))) break;
  }
  finalizeSegment(path);
};
var PathParser = class {
  constructor(pathString) {
    this.segments = [];
    this.pathValue = pathString;
    this.max = pathString.length;
    this.index = 0;
    this.param = 0;
    this.segmentStart = 0;
    this.data = [];
    this.err = "";
  }
};
var parsePathString = (pathInput) => {
  let path;
  if (typeof pathInput !== "string") path = pathInput.slice(0);
  else {
    const parser = new PathParser(pathInput);
    skipSpaces(parser);
    while (parser.index < parser.max && !parser.err.length) scanSegment(parser);
    if (parser.err.length) throw TypeError(parser.err);
    path = parser.segments;
  }
  const first = path[0];
  if (!first) return path;
  if (typeof first[0] !== "string") throw new TypeError(`${error}: invalid path segment at index 0`);
  if (first[0] === "m")
    path[0] = [
      "M",
      first[1],
      first[2]
    ];
  else if (first[0] !== "M") throw new TypeError(`${error}: path data must begin with a moveto command`);
  return path;
};
var absolutizeSegment = (segment, _index, lastX, lastY) => {
  const [pathCommand] = segment;
  const absCommand = pathCommand.toUpperCase();
  if (absCommand === pathCommand) return segment;
  if (absCommand === "A") return [
    absCommand,
    segment[1],
    segment[2],
    segment[3],
    segment[4],
    segment[5],
    segment[6] + lastX,
    segment[7] + lastY
  ];
  else if (absCommand === "V") return [absCommand, segment[1] + lastY];
  else if (absCommand === "H") return [absCommand, segment[1] + lastX];
  else if (absCommand === "L") return [
    absCommand,
    segment[1] + lastX,
    segment[2] + lastY
  ];
  else if (absCommand === "C") return [
    absCommand,
    segment[1] + lastX,
    segment[2] + lastY,
    segment[3] + lastX,
    segment[4] + lastY,
    segment[5] + lastX,
    segment[6] + lastY
  ];
  else {
    const absValues = [];
    const seglen = segment.length;
    for (let j = 1; j < seglen; j += 1) absValues.push(segment[j] + (j % 2 ? lastX : lastY));
    return [absCommand].concat(absValues);
  }
};
var iterate = (path, iterator) => {
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  let i = 0;
  while (i < path.length) {
    const segment = path[i];
    const pathCommand = segment[0];
    if (typeof pathCommand !== "string") throw new TypeError(`${error}: invalid path segment at index ${i}`);
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const iteratorResult = iterator(segment, i, x, y);
    if (iteratorResult === false) break;
    if (absCommand === "Z") {
      x = mx;
      y = my;
    } else if (absCommand === "H") x = segment[1] + (isRelative ? x : 0);
    else if (absCommand === "V") y = segment[1] + (isRelative ? y : 0);
    else {
      const segLen = segment.length;
      x = segment[segLen - 2] + (isRelative ? x : 0);
      y = segment[segLen - 1] + (isRelative ? y : 0);
      if (absCommand === "M") {
        mx = x;
        my = y;
      }
    }
    if (iteratorResult) path[i] = iteratorResult;
    i += 1;
  }
  return path;
};
var pathToAbsolute = (pathInput) => {
  const path = parsePathString(pathInput);
  return iterate(path, absolutizeSegment);
};
var relativizeSegment = (segment, index, lastX, lastY) => {
  const [pathCommand] = segment;
  const relCommand = pathCommand.toLowerCase();
  if (index === 0 || pathCommand === relCommand) return segment;
  if (relCommand === "a") return [
    relCommand,
    segment[1],
    segment[2],
    segment[3],
    segment[4],
    segment[5],
    segment[6] - lastX,
    segment[7] - lastY
  ];
  else if (relCommand === "v") return [relCommand, segment[1] - lastY];
  else if (relCommand === "h") return [relCommand, segment[1] - lastX];
  else if (relCommand === "l") return [
    relCommand,
    segment[1] - lastX,
    segment[2] - lastY
  ];
  else {
    const relValues = [];
    const seglen = segment.length;
    for (let j = 1; j < seglen; j += 1) relValues.push(segment[j] - (j % 2 ? lastX : lastY));
    return [relCommand].concat(relValues);
  }
};
var pathToRelative = (pathInput) => {
  const path = parsePathString(pathInput);
  return iterate(path, relativizeSegment);
};
var lineToCubic = (x1, y1, x2, y2) => {
  const c1 = midPoint([x1, y1], [x2, y2], 1 / 3);
  const c2 = midPoint([x1, y1], [x2, y2], 2 / 3);
  return [
    c1[0],
    c1[1],
    c2[0],
    c2[1],
    x2,
    y2
  ];
};
var arcToCubic = (X1, Y1, RX, RY, angle, LAF, SF, X2, Y2, recursive) => {
  let x1 = X1;
  let y1 = Y1;
  let rx = Math.abs(RX);
  let ry = Math.abs(RY);
  let x2 = X2;
  let y2 = Y2;
  const d120 = Math.PI * 120 / 180;
  if (!recursive && (rx === 0 || ry === 0)) return lineToCubic(X1, Y1, X2, Y2);
  const rad = Math.PI / 180 * (+angle || 0);
  let res = [];
  let xy;
  let f1;
  let f2;
  let cx;
  let cy;
  if (!recursive) {
    xy = rotateVector(x1, y1, -rad);
    x1 = xy.x;
    y1 = xy.y;
    xy = rotateVector(x2, y2, -rad);
    x2 = xy.x;
    y2 = xy.y;
    const x = (x1 - x2) / 2;
    const y = (y1 - y2) / 2;
    let h = x * x / (rx * rx) + y * y / (ry * ry);
    if (h > 1) {
      h = Math.sqrt(h);
      rx *= h;
      ry *= h;
    }
    const rx2 = rx * rx;
    const ry2 = ry * ry;
    const k = (LAF === SF ? -1 : 1) * Math.sqrt(Math.abs((rx2 * ry2 - rx2 * y * y - ry2 * x * x) / (rx2 * y * y + ry2 * x * x)));
    cx = k * rx * y / ry + (x1 + x2) / 2;
    cy = k * -ry * x / rx + (y1 + y2) / 2;
    f1 = Math.asin(((y1 - cy) / ry * 10 ** 9 >> 0) / 10 ** 9);
    f2 = Math.asin(((y2 - cy) / ry * 10 ** 9 >> 0) / 10 ** 9);
    f1 = x1 < cx ? Math.PI - f1 : f1;
    f2 = x2 < cx ? Math.PI - f2 : f2;
    if (f1 < 0) f1 = Math.PI * 2 + f1;
    if (f2 < 0) f2 = Math.PI * 2 + f2;
    if (SF && f1 > f2) f1 -= Math.PI * 2;
    if (!SF && f2 > f1) f2 -= Math.PI * 2;
  } else [f1, f2, cx, cy] = recursive;
  let df = f2 - f1;
  if (Math.abs(df) > d120) {
    const f2old = f2;
    const x2old = x2;
    const y2old = y2;
    f2 = f1 + d120 * (SF && f2 > f1 ? 1 : -1);
    x2 = cx + rx * Math.cos(f2);
    y2 = cy + ry * Math.sin(f2);
    res = arcToCubic(x2, y2, rx, ry, angle, 0, SF, x2old, y2old, [
      f2,
      f2old,
      cx,
      cy
    ]);
  }
  df = f2 - f1;
  const c1 = Math.cos(f1);
  const s1 = Math.sin(f1);
  const c2 = Math.cos(f2);
  const s2 = Math.sin(f2);
  const t = Math.tan(df / 4);
  const hx = 4 / 3 * rx * t;
  const hy = 4 / 3 * ry * t;
  const m1 = [x1, y1];
  const m2 = [x1 + hx * s1, y1 - hy * c1];
  const m3 = [x2 + hx * s2, y2 - hy * c2];
  const m4 = [x2, y2];
  m2[0] = 2 * m1[0] - m2[0];
  m2[1] = 2 * m1[1] - m2[1];
  if (recursive) return [
    m2[0],
    m2[1],
    m3[0],
    m3[1],
    m4[0],
    m4[1]
  ].concat(res);
  res = [
    m2[0],
    m2[1],
    m3[0],
    m3[1],
    m4[0],
    m4[1]
  ].concat(res);
  const newres = [];
  for (let i = 0, ii = res.length; i < ii; i += 1) newres[i] = i % 2 ? rotateVector(res[i - 1], res[i], rad).y : rotateVector(res[i], res[i + 1], rad).x;
  return newres;
};
var quadToCubic = (x1, y1, qx, qy, x2, y2) => {
  const r13 = 1 / 3;
  const r23 = 2 / 3;
  return [
    r13 * x1 + r23 * qx,
    r13 * y1 + r23 * qy,
    r13 * x2 + r23 * qx,
    r13 * y2 + r23 * qy,
    x2,
    y2
  ];
};
var segmentToCubic = (segment, params) => {
  const pathCommand = segment[0];
  const values = segment.slice(1).map(Number);
  const [x, y] = values;
  const { x1: px1, y1: py1 } = params;
  if (!"TQ".includes(pathCommand)) {
    params.qx = null;
    params.qy = null;
  }
  if (pathCommand === "M") {
    params.mx = x;
    params.my = y;
    params.x = x;
    params.y = y;
    return segment;
  } else if (pathCommand === "A") return ["C"].concat(arcToCubic(px1, py1, values[0], values[1], values[2], values[3], values[4], values[5], values[6]));
  else if (pathCommand === "Q") {
    params.qx = x;
    params.qy = y;
    return ["C"].concat(quadToCubic(px1, py1, values[0], values[1], values[2], values[3]));
  } else if (pathCommand === "L") return ["C"].concat(lineToCubic(px1, py1, x, y));
  else if (pathCommand === "Z") return ["C"].concat(lineToCubic(px1, py1, params.mx, params.my));
  return segment;
};
var normalizeSegment = (segment, params, prevCommand) => {
  const [pathCommand] = segment;
  const absCommand = pathCommand.toUpperCase();
  const isRelative = pathCommand !== absCommand;
  const { x, y } = params;
  if (!"TQ".includes(absCommand)) {
    params.qx = null;
    params.qy = null;
  }
  const absolute = (index) => {
    const value = segment[index];
    if (!isRelative) return value;
    return index % 2 === 1 ? value + x : value + y;
  };
  if (absCommand === "A") return [
    "A",
    segment[1],
    segment[2],
    segment[3],
    segment[4],
    segment[5],
    segment[6] + (isRelative ? x : 0),
    segment[7] + (isRelative ? y : 0)
  ];
  else if (absCommand === "H") return [
    "L",
    absolute(1),
    y
  ];
  else if (absCommand === "V") return [
    "L",
    x,
    segment[1] + (isRelative ? y : 0)
  ];
  else if (absCommand === "L") return [
    "L",
    absolute(1),
    absolute(2)
  ];
  else if (absCommand === "M") return [
    "M",
    absolute(1),
    absolute(2)
  ];
  else if (absCommand === "C") return [
    "C",
    absolute(1),
    absolute(2),
    absolute(3),
    absolute(4),
    absolute(5),
    absolute(6)
  ];
  else if (absCommand === "S") {
    const canReflect = prevCommand != null && "CS".includes(prevCommand);
    return [
      "C",
      canReflect && params.x2 != null ? x * 2 - params.x2 : x,
      canReflect && params.y2 != null ? y * 2 - params.y2 : y,
      absolute(1),
      absolute(2),
      absolute(3),
      absolute(4)
    ];
  } else if (absCommand === "T") {
    const qx = params.qx != null ? x * 2 - params.qx : x;
    const qy = params.qy != null ? y * 2 - params.qy : y;
    params.qx = qx;
    params.qy = qy;
    return [
      "Q",
      qx,
      qy,
      absolute(1),
      absolute(2)
    ];
  } else if (absCommand === "Q") {
    const nqx = absolute(1);
    const nqy = absolute(2);
    params.qx = nqx;
    params.qy = nqy;
    return [
      "Q",
      nqx,
      nqy,
      absolute(3),
      absolute(4)
    ];
  } else if (absCommand === "Z") return ["Z"];
  return segment;
};
var paramsParser = {
  mx: 0,
  my: 0,
  x1: 0,
  y1: 0,
  x2: null,
  y2: null,
  x: 0,
  y: 0,
  qx: null,
  qy: null
};
var pathToCurve = (pathInput) => {
  const params = { ...paramsParser };
  const path = parsePathString(pathInput);
  let prevCommand = null;
  return iterate(path, (seg, index, lastX, lastY) => {
    params.x = lastX;
    params.y = lastY;
    const normalSegment = normalizeSegment(seg, params, prevCommand);
    if (normalSegment[0] === "M") {
      params.mx = normalSegment[1];
      params.my = normalSegment[2];
    }
    let result = segmentToCubic(normalSegment, params);
    if (result[0] === "C" && result.length > 7) {
      const values = result;
      const segments = [];
      for (let i = 7; i < values.length; i += 6) segments.push(["C"].concat(values.slice(i, i + 6)));
      path.splice(index + 1, 0, ...segments);
      result = values.slice(0, 7);
    }
    const seglen = result.length;
    params.x1 = +result[seglen - 2];
    params.y1 = +result[seglen - 1];
    if (normalSegment[0] === "C") {
      params.x2 = +result[seglen - 4];
      params.y2 = +result[seglen - 3];
    } else {
      params.x2 = null;
      params.y2 = null;
    }
    prevCommand = normalSegment[0];
    return result;
  });
};
var pathToString = (path, roundOption) => {
  const pathLen = path.length;
  let { round } = defaultOptions;
  let segment = path[0];
  let result = "";
  round = roundOption === "off" ? roundOption : typeof roundOption === "number" && roundOption >= 0 ? roundOption : typeof round === "number" && round >= 0 ? round : "off";
  const pow = round === "off" ? 0 : 10 ** round;
  for (let i = 0; i < pathLen; i += 1) {
    segment = path[i];
    const pathCommand = segment[0];
    const segLen = segment.length;
    result += pathCommand;
    if (round === "off") for (let j = 1; j < segLen; j += 1) {
      result += segment[j];
      if (j !== segLen - 1) result += " ";
    }
    else for (let j = 1; j < segLen; j += 1) {
      result += Math.round(segment[j] * pow) / pow;
      if (j !== segLen - 1) result += " ";
    }
  }
  return result;
};
var emptyBBox = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  x2: 0,
  y2: 0,
  cx: 0,
  cy: 0,
  cz: 0
};
var getPathBBox = (pathInput) => {
  if (!pathInput) return { ...emptyBBox };
  const path = parsePathString(pathInput);
  if (!path.length) return { ...emptyBBox };
  let pathCommand = "M";
  let mx = 0;
  let my = 0;
  const { max, min } = Math;
  let xMin = Infinity;
  let yMin = Infinity;
  let xMax = -Infinity;
  let yMax = -Infinity;
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  let paramX1 = 0;
  let paramY1 = 0;
  let paramX2 = 0;
  let paramY2 = 0;
  let paramQX = null;
  let paramQY = null;
  iterate(path, (seg, index, lastX, lastY) => {
    [pathCommand] = seg;
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const absoluteSegment = isRelative ? absolutizeSegment(seg, index, lastX, lastY) : seg;
    const normalSegment = absCommand === "V" ? [
      "L",
      lastX,
      absoluteSegment[1]
    ] : absCommand === "H" ? [
      "L",
      absoluteSegment[1],
      lastY
    ] : absoluteSegment;
    [pathCommand] = normalSegment;
    if (absCommand !== "T" && absCommand !== "Q") {
      paramQX = null;
      paramQY = null;
    }
    if (pathCommand === "M") {
      [, mx, my] = normalSegment;
      minX = mx;
      minY = my;
      maxX = mx;
      maxY = my;
    } else if (pathCommand === "L") [minX, minY, maxX, maxY] = getLineBBox(lastX, lastY, normalSegment[1], normalSegment[2]);
    else if (pathCommand === "A") [minX, minY, maxX, maxY] = getArcBBox(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4], normalSegment[5], normalSegment[6], normalSegment[7]);
    else if (pathCommand === "S") {
      const cp1x = paramX1 * 2 - paramX2;
      const cp1y = paramY1 * 2 - paramY2;
      [minX, minY, maxX, maxY] = getCubicBBox(lastX, lastY, cp1x, cp1y, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4]);
    } else if (pathCommand === "C") [minX, minY, maxX, maxY] = getCubicBBox(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4], normalSegment[5], normalSegment[6]);
    else if (pathCommand === "T") {
      paramQX = paramQX === null ? lastX : paramX1 * 2 - paramQX;
      paramQY = paramQY === null ? lastY : paramY1 * 2 - paramQY;
      [minX, minY, maxX, maxY] = getQuadBBox(lastX, lastY, paramQX, paramQY, normalSegment[1], normalSegment[2]);
    } else if (pathCommand === "Q") {
      paramQX = normalSegment[1];
      paramQY = normalSegment[2];
      [minX, minY, maxX, maxY] = getQuadBBox(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4]);
    } else if (pathCommand === "Z") [minX, minY, maxX, maxY] = getLineBBox(lastX, lastY, mx, my);
    xMin = min(minX, xMin);
    yMin = min(minY, yMin);
    xMax = max(maxX, xMax);
    yMax = max(maxY, yMax);
    if (pathCommand === "Z") {
      paramX1 = mx;
      paramY1 = my;
    } else {
      const segLen = normalSegment.length;
      paramX1 = normalSegment[segLen - 2];
      paramY1 = normalSegment[segLen - 1];
    }
    if (pathCommand === "C") {
      paramX2 = normalSegment[3];
      paramY2 = normalSegment[4];
    } else if (pathCommand === "S") {
      paramX2 = normalSegment[1];
      paramY2 = normalSegment[2];
    } else {
      paramX2 = paramX1;
      paramY2 = paramY1;
    }
  });
  const width = xMax - xMin;
  const height = yMax - yMin;
  return {
    width,
    height,
    x: xMin,
    y: yMin,
    x2: xMax,
    y2: yMax,
    cx: xMin + width / 2,
    cy: yMin + height / 2,
    cz: Math.max(width, height) + Math.min(width, height) / 2
  };
};
var measureSegments = (pathInput) => {
  const path = parsePathString(pathInput);
  const measures = [];
  let paramX1 = 0;
  let paramY1 = 0;
  let paramX2 = 0;
  let paramY2 = 0;
  let paramQX = null;
  let paramQY = null;
  let pathCommand = "M";
  let mx = 0;
  let my = 0;
  let totalLength = 0;
  iterate(path, (seg, index, lastX, lastY) => {
    pathCommand = seg[0];
    const absCommand = pathCommand.toUpperCase();
    const absoluteSegment = absCommand !== pathCommand ? absolutizeSegment(seg, index, lastX, lastY) : seg;
    const normalSegment = absCommand === "V" ? [
      "L",
      lastX,
      absoluteSegment[1]
    ] : absCommand === "H" ? [
      "L",
      absoluteSegment[1],
      lastY
    ] : absoluteSegment;
    pathCommand = normalSegment[0];
    if (!"TQ".includes(absCommand)) {
      paramQX = null;
      paramQY = null;
    }
    let length = 0;
    let geometry = normalSegment;
    if (pathCommand === "M") {
      mx = normalSegment[1];
      my = normalSegment[2];
    } else if (pathCommand === "L") length = getLineLength(lastX, lastY, normalSegment[1], normalSegment[2]);
    else if (pathCommand === "A") length = getArcLength(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4], normalSegment[5], normalSegment[6], normalSegment[7]);
    else if (pathCommand === "S") {
      const cp1x = paramX1 * 2 - paramX2;
      const cp1y = paramY1 * 2 - paramY2;
      geometry = [
        "C",
        cp1x,
        cp1y,
        normalSegment[1],
        normalSegment[2],
        normalSegment[3],
        normalSegment[4]
      ];
      length = getCubicLength(lastX, lastY, cp1x, cp1y, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4]);
    } else if (pathCommand === "C") length = getCubicLength(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4], normalSegment[5], normalSegment[6]);
    else if (pathCommand === "T") {
      paramQX = paramQX === null ? lastX : paramX1 * 2 - paramQX;
      paramQY = paramQY === null ? lastY : paramY1 * 2 - paramQY;
      geometry = [
        "Q",
        paramQX,
        paramQY,
        normalSegment[1],
        normalSegment[2]
      ];
      length = getQuadLength(lastX, lastY, paramQX, paramQY, normalSegment[1], normalSegment[2]);
    } else if (pathCommand === "Q") {
      paramQX = normalSegment[1];
      paramQY = normalSegment[2];
      length = getQuadLength(lastX, lastY, normalSegment[1], normalSegment[2], normalSegment[3], normalSegment[4]);
    } else if (pathCommand === "Z") length = getLineLength(lastX, lastY, mx, my);
    const endX = pathCommand === "Z" ? mx : geometry[geometry.length - 2];
    const endY = pathCommand === "Z" ? my : geometry[geometry.length - 1];
    measures.push({
      segment: seg,
      index,
      length,
      lengthAtSegment: totalLength,
      startX: lastX,
      startY: lastY,
      endX,
      endY,
      geometry
    });
    totalLength += length;
    if (pathCommand === "Z") {
      paramX1 = mx;
      paramY1 = my;
    } else {
      paramX1 = normalSegment[normalSegment.length - 2];
      paramY1 = normalSegment[normalSegment.length - 1];
    }
    if (pathCommand === "C") {
      paramX2 = normalSegment[3];
      paramY2 = normalSegment[4];
    } else if (pathCommand === "S") {
      paramX2 = normalSegment[1];
      paramY2 = normalSegment[2];
    } else {
      paramX2 = paramX1;
      paramY2 = paramY1;
    }
  });
  return measures;
};
var getTotalLength = (pathInput) => {
  const measures = measureSegments(pathInput);
  const last = measures[measures.length - 1];
  return last ? last.lengthAtSegment + last.length : 0;
};
var DISTANCE_EPSILON = 1e-5;
var buildPathLengthTable = (path) => {
  const measures = [];
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  let totalLength = 0;
  let movetoCount = 0;
  for (const [index, segment] of path.entries()) {
    const command = segment[0];
    const measure = {
      segment,
      index,
      startX: x,
      startY: y,
      endX: x,
      endY: y,
      length: 0,
      lengthAtSegment: totalLength,
      geometry: segment
    };
    if (command === "M") {
      mx = segment[1];
      my = segment[2];
      measure.endX = mx;
      measure.endY = my;
      movetoCount += 1;
    } else if (command === "L") {
      measure.endX = segment[1];
      measure.endY = segment[2];
      measure.length = getLineLength(x, y, measure.endX, measure.endY);
    } else if (command === "C") {
      measure.endX = segment[5];
      measure.endY = segment[6];
      measure.length = getCubicLength(x, y, segment[1], segment[2], segment[3], segment[4], measure.endX, measure.endY);
    } else if (command === "Q") {
      measure.endX = segment[3];
      measure.endY = segment[4];
      measure.length = getQuadLength(x, y, segment[1], segment[2], measure.endX, measure.endY);
    } else if (command === "A") {
      measure.endX = segment[6];
      measure.endY = segment[7];
      measure.length = getArcLength(x, y, segment[1], segment[2], segment[3], segment[4], segment[5], measure.endX, measure.endY);
    } else if (command === "Z") {
      measure.endX = mx;
      measure.endY = my;
      measure.length = getLineLength(x, y, mx, my);
    }
    measures.push(measure);
    totalLength += measure.length;
    x = measure.endX;
    y = measure.endY;
  }
  const [startX, startY] = path[0]?.slice(1) ?? [];
  const last = measures[measures.length - 1];
  const isLoop = movetoCount === 1 && !!last && Math.hypot(last.endX - startX, last.endY - startY) <= 1e-5;
  return {
    measures,
    totalLength,
    startX,
    startY,
    isLoop
  };
};
var buildPathLengthTableFromMeasures = (segmentMeasures) => {
  let movetoCount = 0;
  for (const measure of segmentMeasures) if (measure.geometry[0] === "M") movetoCount += 1;
  const first = segmentMeasures[0];
  const last = segmentMeasures[segmentMeasures.length - 1];
  const startX = first?.endX ?? 0;
  const startY = first?.endY ?? 0;
  return {
    measures: segmentMeasures,
    totalLength: last ? last.lengthAtSegment + last.length : 0,
    startX,
    startY,
    isLoop: movetoCount === 1 && !!last && Math.hypot(last.endX - startX, last.endY - startY) <= 1e-5
  };
};
var getPointAtTable = (table, distance2) => {
  const { measures, startX, startY } = table;
  if (!measures.length) return {
    x: 0,
    y: 0
  };
  if (typeof distance2 !== "number" || Number.isNaN(distance2) || distance2 < 1e-5) return {
    x: startX,
    y: startY
  };
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (measures[mid].lengthAtSegment < distance2) low = mid;
    else high = mid - 1;
  }
  const measure = measures[low];
  const { geometry: segment, startX: x1, startY: y1, endX, endY } = measure;
  const command = segment[0];
  const offset = distance2 - measure.lengthAtSegment;
  if (command === "M") return {
    x: endX,
    y: endY
  };
  if (command === "L") return getPointAtLineLength(x1, y1, endX, endY, offset);
  if (command === "C") return getPointAtCubicLength(x1, y1, segment[1], segment[2], segment[3], segment[4], endX, endY, offset);
  if (command === "Q") return getPointAtQuadLength(x1, y1, segment[1], segment[2], endX, endY, offset);
  if (command === "A") return getPointAtArcLength(x1, y1, segment[1], segment[2], segment[3], segment[4], segment[5], endX, endY, offset);
  return getPointAtLineLength(x1, y1, endX, endY, offset);
};
var cleanZero = (value) => value === 0 ? 0 : value;
var normalizeVector = (x, y) => {
  const length = Math.sqrt(x * x + y * y);
  return length > 0 ? {
    x: cleanZero(x / length),
    y: cleanZero(y / length)
  } : {
    x: 0,
    y: 0
  };
};
var frameFrom = (point, x, y) => {
  const tangent = normalizeVector(x, y);
  return {
    point: {
      x: cleanZero(point.x),
      y: cleanZero(point.y)
    },
    tangent,
    normal: {
      x: cleanZero(-tangent.y),
      y: cleanZero(tangent.x)
    },
    angle: Math.atan2(tangent.y, tangent.x) * 180 / Math.PI
  };
};
var lineFrame = (startX, startY, endX, endY, offset, length) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const ratio = length > 0 ? Math.min(Math.max(offset / length, 0), 1) : 0;
  return frameFrom({
    x: startX + dx * ratio,
    y: startY + dy * ratio
  }, dx, dy);
};
var cubicFrame = (coords, offset, length) => {
  const t = offset <= 0 ? 0 : offset >= length ? 1 : getTAtBezierLength(coords, offset);
  const point = getPointAtCubicSegmentLength(coords, t);
  const derivative = computeBezier(deriveBezier(getBezierPoints(coords))[0], t);
  return frameFrom(point, derivative.x, derivative.y);
};
var quadFrame = (coords, offset, length) => {
  const t = offset <= 0 ? 0 : offset >= length ? 1 : getTAtBezierLength(coords, offset);
  const point = getPointAtQuadSegmentLength(coords, t);
  const derivative = computeBezier(deriveBezier(getBezierPoints(coords))[0], t);
  return frameFrom(point, derivative.x, derivative.y);
};
var arcFrame = (startX, startY, RX, RY, rotation, LAF, SF, endX, endY, offset, length) => {
  const { center, rx, ry, startAngle, endAngle } = getArcProps(startX, startY, RX, RY, rotation, LAF, SF, endX, endY);
  if (rx === 0 || ry === 0) return lineFrame(startX, startY, endX, endY, offset, length);
  const sweepAngle = endAngle - startAngle;
  const { PI, cos, sin } = Math;
  const xRotRad = (rotation % 360 + 360) % 360 * (PI / 180);
  const tangentAt = (alpha2) => {
    const cosA = cos(alpha2);
    const sinA = sin(alpha2);
    return {
      x: -cos(xRotRad) * rx * sinA - sin(xRotRad) * ry * cosA,
      y: -sin(xRotRad) * rx * sinA + cos(xRotRad) * ry * cosA
    };
  };
  const pointAt = (alpha2) => {
    const ellipseX = rx * cos(alpha2);
    const ellipseY = ry * sin(alpha2);
    return {
      x: cos(xRotRad) * ellipseX - sin(xRotRad) * ellipseY + center.x,
      y: sin(xRotRad) * ellipseX + cos(xRotRad) * ellipseY + center.y
    };
  };
  if (length <= 0) return frameFrom({
    x: startX,
    y: startY
  }, 0, 0);
  const direction = sweepAngle < 0 ? -1 : 1;
  if (offset <= 0) {
    const tangent2 = tangentAt(startAngle);
    return frameFrom({
      x: startX,
      y: startY
    }, direction * tangent2.x, direction * tangent2.y);
  }
  if (offset >= length) {
    const tangent2 = tangentAt(endAngle);
    return frameFrom({
      x: endX,
      y: endY
    }, direction * tangent2.x, direction * tangent2.y);
  }
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 25; i += 1) {
    const mid = (lo + hi) / 2;
    if (Math.abs(arcLengthBetween(rx, ry, startAngle, startAngle + sweepAngle * mid)) < offset) lo = mid;
    else hi = mid;
  }
  const alpha = startAngle + sweepAngle * ((lo + hi) / 2);
  const tangent = tangentAt(alpha);
  return frameFrom(pointAt(alpha), direction * tangent.x, direction * tangent.y);
};
var getSegmentFrame = (geometry, startX, startY, endX, endY, offset, length) => {
  const command = geometry[0];
  if (command === "M") return frameFrom({
    x: endX,
    y: endY
  }, 0, 0);
  if (command === "L" || command === "Z") return lineFrame(startX, startY, endX, endY, offset, length);
  if (command === "C") {
    const coords = [
      startX,
      startY,
      geometry[1],
      geometry[2],
      geometry[3],
      geometry[4],
      endX,
      endY
    ];
    return cubicFrame(coords, offset, length);
  }
  if (command === "Q") {
    const coords = [
      startX,
      startY,
      geometry[1],
      geometry[2],
      endX,
      endY
    ];
    return quadFrame(coords, offset, length);
  }
  return arcFrame(startX, startY, geometry[1], geometry[2], geometry[3], geometry[4], geometry[5], endX, endY, offset, length);
};
var segmentLength = (measure) => measure.lengthAtSegment + measure.length - measure.lengthAtSegment;
var frameOf = (measure, offset = 0) => {
  if (!measure) return {
    point: {
      x: 0,
      y: 0
    },
    tangent: {
      x: 0,
      y: 0
    },
    normal: {
      x: 0,
      y: 0
    },
    angle: 0
  };
  return getSegmentFrame(measure.geometry, measure.startX, measure.startY, measure.endX, measure.endY, offset, measure.length);
};
var getPropertiesFromMeasure = (measure, offset) => ({
  segment: measure.segment,
  index: measure.index,
  length: segmentLength(measure),
  lengthAtSegment: measure.lengthAtSegment,
  ...frameOf(measure, offset)
});
var getPropertiesFromMeasures = (measures, distance2) => {
  const lastIndex = measures.length - 1;
  const segment = measures[0]?.segment ?? [
    "M",
    0,
    0
  ];
  if (lastIndex <= 0 || !distance2 || distance2 < 0) return {
    segment,
    index: 0,
    length: 0,
    lengthAtSegment: 0,
    ...frameOf(measures[0])
  };
  const last = measures[lastIndex];
  if (distance2 >= last.lengthAtSegment + last.length) return {
    segment: last.segment,
    index: last.index,
    length: segmentLength(last),
    lengthAtSegment: last.lengthAtSegment,
    ...frameOf(last, distance2 - last.lengthAtSegment)
  };
  let index = 1;
  for (let i = lastIndex; i > 0; i--) if (measures[i].lengthAtSegment <= distance2) {
    index = i;
    break;
  }
  const measure = measures[index];
  return {
    segment: measure.segment,
    index: measure.index,
    length: segmentLength(measure),
    lengthAtSegment: measure.lengthAtSegment,
    ...frameOf(measure, distance2 - measure.lengthAtSegment)
  };
};
var getPropertiesAtLength = (pathInput, distance2) => {
  return getPropertiesFromMeasures(measureSegments(pathInput), distance2);
};
var distanceEpsilon = 1e-7;
var precisionShare = 1e-9;
var maxPrecisionFloor = 1e-6;
var minSamples = 64;
var maxSamples = 4096;
var maxScanStep = 8;
var findSegmentIndex$1 = (measures, distance2) => {
  if (distance2 <= 0) return 0;
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (measures[mid].lengthAtSegment <= distance2) low = mid;
    else high = mid - 1;
  }
  return low;
};
var projectOnSegment = (point, startX, startY, endX, endY) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy);
  if (!length) return {
    point: {
      x: startX,
      y: startY
    },
    ratio: 0
  };
  const ratio = ((point.x - startX) * dx + (point.y - startY) * dy) / (length * length);
  const clamped = Math.max(0, Math.min(1, ratio));
  return {
    point: {
      x: startX + dx * clamped,
      y: startY + dy * clamped
    },
    ratio: clamped
  };
};
var getPropertiesAtPoint = (pathInput, point) => {
  const path = parsePathString(pathInput);
  if (!path.length) return {
    closest: {
      x: 0,
      y: 0
    },
    distance: Infinity
  };
  const segmentMeasures = measureSegments(path);
  const table = buildPathLengthTableFromMeasures(segmentMeasures);
  const pathLength = table.totalLength;
  const isLoop = table.isLoop;
  const distanceTo = (p) => {
    const dx = p.x - point.x;
    const dy = p.y - point.y;
    return dx * dx + dy * dy;
  };
  const scanStep = pathLength ? Math.max(pathLength / maxSamples, Math.min(maxScanStep, pathLength / minSamples)) : maxScanStep;
  const candidates = [];
  let bestLength = 0;
  let bestDistance = Infinity;
  let bestPoint = {
    x: 0,
    y: 0
  };
  let previousDistance = Infinity;
  let lastLength = 0;
  let lastDistance = Infinity;
  let lastPoint = {
    x: 0,
    y: 0
  };
  let lastScannedLength = -1;
  const scan = (scanLength) => {
    if (scanLength <= lastScannedLength) return;
    lastScannedLength = scanLength;
    const scanPoint = getPointAtTable(table, scanLength);
    const scanDistance = distanceTo(scanPoint);
    if (lastDistance < scanDistance - scanDistance * distanceEpsilon && lastDistance <= previousDistance + previousDistance * distanceEpsilon) candidates.push({
      length: lastLength,
      distance: lastDistance,
      point: lastPoint
    });
    previousDistance = lastDistance;
    lastLength = scanLength;
    lastDistance = scanDistance;
    lastPoint = scanPoint;
    if (scanDistance < bestDistance) {
      bestLength = scanLength;
      bestDistance = scanDistance;
      bestPoint = scanPoint;
    }
  };
  for (const measure of segmentMeasures) {
    const segmentStart = measure.lengthAtSegment;
    const segmentEnd = segmentStart + measure.length;
    for (let scanLength = segmentStart; scanLength < segmentEnd; scanLength += scanStep) scan(scanLength);
    scan(segmentEnd);
  }
  if (lastDistance < previousDistance - previousDistance * distanceEpsilon) candidates.push({
    length: lastLength,
    distance: lastDistance,
    point: lastPoint
  });
  const refine = (start) => {
    let { length, distance: distance2 } = start;
    let closest2 = start.point;
    let precision = scanStep / 2;
    let beforeLength = 0;
    let afterLength = 0;
    const precisionFloor = Math.min(Math.max(pathLength * precisionShare, 1e-9), maxPrecisionFloor);
    while (precision > precisionFloor) {
      beforeLength = length - precision;
      afterLength = length + precision;
      if (beforeLength < 0) beforeLength = isLoop ? beforeLength + pathLength : -1;
      if (afterLength > pathLength) afterLength = isLoop ? afterLength - pathLength : pathLength + 1;
      const before = beforeLength >= 0 && beforeLength <= pathLength ? getPointAtTable(table, beforeLength) : null;
      const after = afterLength >= 0 && afterLength <= pathLength ? getPointAtTable(table, afterLength) : null;
      const beforeDistance = before ? distanceTo(before) : Infinity;
      const afterDistance = after ? distanceTo(after) : Infinity;
      if (before && beforeDistance < distance2) {
        closest2 = before;
        length = beforeLength;
        distance2 = beforeDistance;
      } else if (after && afterDistance < distance2) {
        closest2 = after;
        length = afterLength;
        distance2 = afterDistance;
      } else precision /= 2;
    }
    const measure = segmentMeasures[findSegmentIndex$1(segmentMeasures, length)];
    const command = measure.geometry[0];
    if (command === "L" || command === "Z") {
      const { point: projected, ratio } = projectOnSegment(point, measure.startX, measure.startY, measure.endX, measure.endY);
      const dx = point.x - projected.x;
      const dy = point.y - projected.y;
      const projectedDistance = dx * dx + dy * dy;
      if (projectedDistance < distance2) {
        closest2 = projected;
        distance2 = projectedDistance;
        length = measure.lengthAtSegment + ratio * measure.length;
      }
    }
    return {
      closest: closest2,
      distance: distance2,
      length,
      measure
    };
  };
  const best = refine({
    length: bestLength,
    distance: bestDistance,
    point: bestPoint
  });
  let closest = best.closest;
  let closestDistance = best.distance;
  let closestLength = best.length;
  let closestMeasure = best.measure;
  candidates.sort((a, b) => a.distance - b.distance);
  for (const candidate of candidates) {
    const refined = refine(candidate);
    if (refined.distance < closestDistance) {
      closest = refined.closest;
      closestDistance = refined.distance;
      closestLength = refined.length;
      closestMeasure = refined.measure;
    }
  }
  for (const measure of segmentMeasures) {
    const command = measure.geometry[0];
    let projected;
    let ratio = 0;
    if (command === "M") projected = {
      x: measure.endX,
      y: measure.endY
    };
    else if (command === "L" || command === "Z") {
      const projection = projectOnSegment(point, measure.startX, measure.startY, measure.endX, measure.endY);
      projected = projection.point;
      ratio = projection.ratio;
    } else continue;
    const dx = point.x - projected.x;
    const dy = point.y - projected.y;
    const projectedDistance = dx * dx + dy * dy;
    if (!Number.isFinite(projectedDistance) || projectedDistance >= closestDistance) continue;
    const projectedLength = measure.lengthAtSegment + ratio * measure.length;
    closest = projected;
    closestDistance = projectedDistance;
    closestLength = projectedLength;
    closestMeasure = measure;
  }
  const segment = getPropertiesFromMeasure(closestMeasure, Math.max(0, Math.min(closestMeasure.length, closestLength - closestMeasure.lengthAtSegment)));
  return {
    closest,
    distance: Math.sqrt(closestDistance),
    segment
  };
};
var getClosestPoint = (pathInput, point) => {
  return getPropertiesAtPoint(pathInput, point).closest;
};
var getCubicSegArea = (x1, y1, c1x, c1y, c2x, c2y, x2, y2) => {
  return 3 * ((y2 - y1) * (c1x + c2x) - (x2 - x1) * (c1y + c2y) + c1y * (x1 - c2x) - c1x * (y1 - c2y) + y2 * (c2x + x1 / 3) - x2 * (c2y + y1 / 3)) / 20;
};
var getPathArea = (path) => getCurveArea(pathToCurve(path));
var getCurveArea = (path) => {
  let x = 0;
  let y = 0;
  let len = 0;
  return path.map((seg) => {
    switch (seg[0]) {
      case "M":
        [, x, y] = seg;
        return 0;
      default:
        len = getCubicSegArea(x, y, seg[1], seg[2], seg[3], seg[4], seg[5], seg[6]);
        [x, y] = seg.slice(-2);
        return len;
    }
  }).reduce((a, b) => a + b, 0);
};
var getDrawDirection = (path) => {
  return getCurveArea(pathToCurve(path)) >= 0;
};
var normalizePath = (pathInput) => {
  const path = parsePathString(pathInput);
  const params = { ...paramsParser };
  let prevCommand = null;
  return iterate(path, (seg, _, lastX, lastY) => {
    params.x = lastX;
    params.y = lastY;
    const result = normalizeSegment(seg, params, prevCommand);
    const seglen = result.length;
    params.x1 = +result[seglen - 2];
    params.y1 = +result[seglen - 1];
    if (result[0] === "C" || result[0] === "Q") {
      params.x2 = +result[seglen - 4];
      params.y2 = +result[seglen - 3];
    } else {
      params.x2 = null;
      params.y2 = null;
    }
    prevCommand = result[0];
    return result;
  });
};
var getPointAtLength = (pathInput, distance2) => {
  return getPointAtNormalizedLength(normalizePath(pathInput), distance2);
};
var getPointAtNormalizedLength = (path, distance2) => {
  return getPointAtTable(buildPathLengthTable(path), distance2);
};
var getSegmentAtLength = (pathInput, distance2) => {
  return getPropertiesAtLength(pathInput, distance2).segment;
};
var getSegmentOfPoint = (path, point) => {
  return getPropertiesAtPoint(path, point).segment;
};
var isPathArray = (path) => {
  return Array.isArray(path) && path.every((seg) => {
    const command = seg?.[0];
    if (typeof command !== "string") return false;
    const lk = command.toLowerCase();
    return paramsCounts[lk] === seg.length - 1 && "achlmqstvz".includes(lk) && seg.slice(1).every(Number.isFinite);
  }) && path.length > 0;
};
var isAbsoluteArray = (path) => {
  return isPathArray(path) && path.every(([x]) => x === x.toUpperCase());
};
var isNormalizedArray = (path) => {
  return isAbsoluteArray(path) && path.every(([pc]) => "ACLMQZ".includes(pc));
};
var isPolygonArray = (path) => {
  return isNormalizedArray(path) && path.every(([pc]) => "MLVHZ".includes(pc));
};
var isCurveArray = (path) => {
  return isNormalizedArray(path) && path.every(([pc]) => "MC".includes(pc));
};
var isPointInStroke = (pathInput, point, options) => {
  const { width = 0 } = options ?? {};
  if (typeof width !== "number" || !Number.isFinite(width) || width < 0) throw TypeError(`${error}: width must be a number greater than or equal to 0`);
  const { distance: distance2 } = getPropertiesAtPoint(pathInput, point);
  if (!width) return distance2 < DISTANCE_EPSILON;
  return distance2 <= width / 2;
};
var getIntervalCount = (coords, tolerance) => {
  const [x1, y1, c1x, c1y, c2x, c2y, x2, y2] = coords;
  const d1 = Math.hypot(x1 - 2 * c1x + c2x, y1 - 2 * c1y + c2y);
  const d2 = Math.hypot(c1x - 2 * c2x + x2, c1y - 2 * c2y + y2);
  const flatness = 0.75 * Math.max(d1, d2);
  if (flatness <= tolerance) return 1;
  return Math.ceil(Math.sqrt(flatness / tolerance));
};
var flattenPath = (path, tolerance) => {
  const polygons = [];
  let points = [];
  let current = {
    x: 0,
    y: 0
  };
  for (const segment of path) {
    if (segment[0] === "M") {
      if (points.length > 1) polygons.push(points);
      current = {
        x: segment[1],
        y: segment[2]
      };
      points = [current];
      continue;
    }
    const coords = [
      current.x,
      current.y,
      segment[1],
      segment[2],
      segment[3],
      segment[4],
      segment[5],
      segment[6]
    ];
    const count = getIntervalCount(coords, tolerance);
    for (let i = 1; i <= count; i += 1) {
      const point = getPointAtCubicSegmentLength(coords, i / count);
      points.push(point);
    }
    current = {
      x: segment[5],
      y: segment[6]
    };
  }
  if (points.length > 1) polygons.push(points);
  return polygons;
};
var distanceToSegment = (point, start, end) => {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    const px2 = point.x - start.x;
    const py2 = point.y - start.y;
    return Math.sqrt(px2 * px2 + py2 * py2);
  }
  let ratio = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  ratio = ratio < 0 ? 0 : ratio > 1 ? 1 : ratio;
  const px = point.x - (start.x + dx * ratio);
  const py = point.y - (start.y + dy * ratio);
  return Math.sqrt(px * px + py * py);
};
var getPolygonCrossings = (polygon, point) => {
  const { x, y } = point;
  const count = polygon.length;
  let crossings = 0;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    const current = polygon[i];
    const next = polygon[j];
    if (current.y > y === next.y > y) continue;
    if (x < (next.x - current.x) * (y - current.y) / (next.y - current.y) + current.x) crossings += 1;
  }
  return crossings;
};
var getPolygonWindingNumber = (polygon, point) => {
  const { x, y } = point;
  const count = polygon.length;
  let winding = 0;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    const current = polygon[i];
    const next = polygon[j];
    const side = (next.x - current.x) * (y - current.y) - (next.y - current.y) * (x - current.x);
    if (current.y <= y) {
      if (next.y > y && side > 0) winding += 1;
    } else if (next.y <= y && side < 0) winding -= 1;
  }
  return winding;
};
var isPointOnPolygon = (polygon, point, epsilon) => {
  const count = polygon.length;
  for (let i = 0; i < count; i += 1) {
    const j = (i + 1) % count;
    if (distanceToSegment(point, polygon[i], polygon[j]) <= epsilon) return true;
  }
  return false;
};
var boundaryEpsilon = 1e-9;
var isPointInPath = (pathInput, point, options) => {
  const { fillRule = "nonzero", tolerance = 0.1 } = options ?? {};
  if (fillRule !== "nonzero" && fillRule !== "evenodd") throw TypeError(`${error}: fillRule must be "nonzero" or "evenodd"`);
  if (typeof tolerance !== "number" || !Number.isFinite(tolerance) || tolerance <= 0) throw TypeError(`${error}: tolerance must be a positive number`);
  const path = pathToCurve(pathInput);
  if (!path.length) return false;
  const polygons = flattenPath(path, tolerance);
  let crossings = 0;
  let winding = 0;
  for (const polygon of polygons) {
    if (isPointOnPolygon(polygon, point, boundaryEpsilon)) return true;
    crossings += getPolygonCrossings(polygon, point);
    winding += getPolygonWindingNumber(polygon, point);
  }
  return fillRule === "evenodd" ? crossings % 2 === 1 : winding !== 0;
};
var isRelativeArray = (path) => {
  return isPathArray(path) && path.slice(1).every(([pc]) => pc === pc.toLowerCase());
};
var isValidPath = (pathString) => {
  if (typeof pathString !== "string" || !pathString.length) return false;
  const path = new PathParser(pathString);
  skipSpaces(path);
  while (path.index < path.max && !path.err.length) scanSegment(path);
  return !path.err.length && !!path.segments.length && "mM".includes(path.segments[0][0]);
};
function samplePolygon(path) {
  const points = [];
  let [mx, my] = [0, 0];
  iterate(path, (seg, _index, lastX, lastY) => {
    const cmd = seg[0];
    if (cmd === "M") {
      [mx, my] = [seg[1], seg[2]];
      points.push([mx, my]);
    } else if (cmd === "L") points.push([seg[1], seg[2]]);
    else if (cmd === "C") points.push([seg[5], seg[6]]);
    else if (cmd === "Q") points.push([seg[3], seg[4]]);
    else if (cmd === "A") {
      const [, rx, ry, arcAngle, arcLAF, arcSF, ax2, ay2] = seg;
      points.push(...getArcExtremaPoints(lastX, lastY, rx, ry, arcAngle, arcLAF, arcSF, ax2, ay2));
      points.push([ax2, ay2]);
    }
    else if (cmd === "Z") points.push([mx, my]);
    else throw new TypeError(`${error}: path command "${String(cmd)}" is not supported`);
  });
  return points;
}
var shapeParams = {
  line: [
    "x1",
    "y1",
    "x2",
    "y2"
  ],
  circle: [
    "cx",
    "cy",
    "r"
  ],
  ellipse: [
    "cx",
    "cy",
    "rx",
    "ry"
  ],
  rect: [
    "width",
    "height",
    "x",
    "y",
    "rx",
    "ry"
  ],
  polygon: ["points"],
  polyline: ["points"],
  glyph: ["d"]
};
var isElement = (node) => node !== void 0 && node !== null && typeof node === "object" && node.nodeType === 1;
var getLinePath = (attr) => {
  let { x1, y1, x2, y2 } = attr;
  [x1, y1, x2, y2] = [
    x1,
    y1,
    x2,
    y2
  ].map((a) => +a);
  return [[
    "M",
    x1,
    y1
  ], [
    "L",
    x2,
    y2
  ]];
};
var getPolyPath = (attr) => {
  const pathArray = [];
  const points = (attr.points || "").trim().split(/[\s|,]/).map((a) => +a);
  let index = 0;
  while (index + 1 < points.length) {
    const x = points[index];
    const y = points[index + 1];
    if (Number.isFinite(x) && Number.isFinite(y)) pathArray.push([
      pathArray.length ? "L" : "M",
      x,
      y
    ]);
    index += 2;
  }
  return attr.type === "polygon" && pathArray.length ? [...pathArray, ["z"]] : pathArray;
};
var getCirclePath = (attr) => {
  let { cx, cy, r } = attr;
  [cx, cy, r] = [
    cx,
    cy,
    r
  ].map((a) => +a);
  return [
    [
      "M",
      cx - r,
      cy
    ],
    [
      "a",
      r,
      r,
      0,
      1,
      0,
      2 * r,
      0
    ],
    [
      "a",
      r,
      r,
      0,
      1,
      0,
      -2 * r,
      0
    ]
  ];
};
var getEllipsePath = (attr) => {
  let { cx, cy } = attr;
  let rx = attr.rx || 0;
  let ry = attr.ry || rx;
  [cx, cy, rx, ry] = [
    cx,
    cy,
    rx,
    ry
  ].map((a) => +a);
  return [
    [
      "M",
      cx - rx,
      cy
    ],
    [
      "a",
      rx,
      ry,
      0,
      1,
      0,
      2 * rx,
      0
    ],
    [
      "a",
      rx,
      ry,
      0,
      1,
      0,
      -2 * rx,
      0
    ]
  ];
};
var getRectanglePath = (attr) => {
  const x = +attr.x || 0;
  const y = +attr.y || 0;
  const w = +attr.width;
  const h = +attr.height;
  const rxValue = attr.rx === void 0 || attr.rx === null ? void 0 : +attr.rx;
  const ryValue = attr.ry === void 0 || attr.ry === null ? void 0 : +attr.ry;
  let rx = rxValue ?? ryValue ?? 0;
  let ry = ryValue ?? rxValue ?? 0;
  if (rx > 0 && ry > 0) {
    rx = Math.min(rx, w / 2);
    ry = Math.min(ry, h / 2);
    return [
      [
        "M",
        x + rx,
        y
      ],
      ["h", w - rx * 2],
      [
        "a",
        rx,
        ry,
        0,
        0,
        1,
        rx,
        ry
      ],
      ["v", h - ry * 2],
      [
        "a",
        rx,
        ry,
        0,
        0,
        1,
        -rx,
        ry
      ],
      ["h", -w + rx * 2],
      [
        "a",
        rx,
        ry,
        0,
        0,
        1,
        -rx,
        -ry
      ],
      ["v", -h + ry * 2],
      [
        "a",
        rx,
        ry,
        0,
        0,
        1,
        rx,
        -ry
      ],
      ["Z"]
    ];
  }
  return [
    [
      "M",
      x,
      y
    ],
    ["h", w],
    ["v", h],
    ["H", x],
    ["Z"]
  ];
};
var shapeToPathArray = (element) => {
  const supportedShapes = Object.keys(shapeParams);
  const targetIsElement = isElement(element);
  const tagName = targetIsElement ? element.tagName : null;
  if (tagName && [...supportedShapes, "path"].every((s) => tagName !== s)) throw TypeError(`${error}: "${tagName}" is not SVGElement`);
  const type = targetIsElement ? tagName : element.type;
  const shapeAttrs = shapeParams[type];
  const config = { type };
  if (targetIsElement) shapeAttrs.forEach((p) => {
    config[p] = element.getAttribute(p);
  });
  else Object.assign(config, element);
  let pathArray = [];
  if (type === "circle") pathArray = getCirclePath(config);
  else if (type === "ellipse") pathArray = getEllipsePath(config);
  else if (["polyline", "polygon"].includes(type)) pathArray = getPolyPath(config);
  else if (type === "rect") pathArray = getRectanglePath(config);
  else if (type === "line") pathArray = getLinePath(config);
  else if (["glyph", "path"].includes(type)) pathArray = parsePathString(targetIsElement ? element.getAttribute("d") || "" : element.d || "");
  if (isPathArray(pathArray) && pathArray.length) return pathArray;
  return false;
};
var shapeToPath = (element, replace, ownerDocument) => {
  const doc = ownerDocument || document;
  const supportedShapes = Object.keys(shapeParams);
  const targetIsElement = isElement(element);
  const tagName = targetIsElement ? element.tagName : null;
  if (tagName === "path") throw TypeError(`${error}: "${tagName}" is already SVGPathElement`);
  if (tagName && supportedShapes.every((s) => tagName !== s)) throw TypeError(`${error}: "${tagName}" is not SVGElement`);
  const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  const type = targetIsElement ? tagName : element.type;
  const shapeAttrs = shapeParams[type];
  const config = { type };
  const round = defaultOptions.round;
  const pathArray = shapeToPathArray(element);
  const description = pathArray && pathArray.length ? pathToString(pathArray, round) : "";
  if (targetIsElement) {
    shapeAttrs.forEach((p) => {
      config[p] = element.getAttribute(p);
    });
    for (let i = 0; i < element.attributes.length; i++) {
      const attr = element.attributes[i];
      if (attr && !shapeAttrs.includes(attr.name)) path.setAttribute(attr.name, attr.value);
    }
  } else {
    Object.assign(config, element);
    Object.keys(config).forEach((k) => {
      if (!shapeAttrs.includes(k) && k !== "type") path.setAttribute(k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), config[k]);
    });
  }
  if (isValidPath(description)) {
    path.setAttribute("d", description);
    if (replace && targetIsElement) {
      element.before(path, element);
      element.remove();
    }
    return path;
  }
  return false;
};
var isMultiPath = (path) => {
  if (typeof path === "string") {
    const matches = path.match(/[Mm]/g);
    return matches ? matches.length > 1 : false;
  }
  if (!Array.isArray(path)) throw new TypeError(error + ": expected string or PathArray");
  if (!isPathArray(path)) return false;
  let moveCount = 0;
  for (const segment of path) if (segment[0].toUpperCase() === "M") {
    moveCount++;
    if (moveCount > 1) return true;
  }
  return false;
};
function isPolylineArray(path) {
  return isNormalizedArray(path) && path.every(([pc]) => "MLVH".includes(pc));
}
var isClosedPath = (path) => {
  if (!path.length) return false;
  return path[path.length - 1][0].toUpperCase() === "Z";
};
var shortenSegment = (segment, normalSegment, params, prevCommand) => {
  const [pathCommand] = segment;
  const { round: defaultRound } = defaultOptions;
  const round = typeof defaultRound === "number" ? defaultRound : 4;
  const normalValues = normalSegment.slice(1);
  const { x2, y2, x, y } = params;
  const [nx, ny] = normalValues.slice(-2);
  const result = segment;
  if (!"TQ".includes(pathCommand)) {
    params.qx = null;
    params.qy = null;
  }
  if (pathCommand === "L") {
    if (roundTo(x, round) === roundTo(nx, round)) return ["V", ny];
    else if (roundTo(y, round) === roundTo(ny, round)) return ["H", nx];
  } else if (pathCommand === "C") {
    const [nx1, ny1] = normalValues;
    if ("CS".includes(prevCommand) && x2 != null && y2 != null && roundTo(nx1, round) === roundTo(x * 2 - x2, round) && roundTo(ny1, round) === roundTo(y * 2 - y2, round)) return [
      "S",
      normalValues[2],
      normalValues[3],
      normalValues[4],
      normalValues[5]
    ];
  } else if (pathCommand === "Q") {
    const [qx, qy] = normalValues;
    params.qx = qx;
    params.qy = qy;
    if ("QT".includes(prevCommand) && x2 != null && y2 != null && roundTo(qx, round) === roundTo(x * 2 - x2, round) && roundTo(qy, round) === roundTo(y * 2 - y2, round)) return [
      "T",
      normalValues[2],
      normalValues[3]
    ];
  }
  return result;
};
var roundSegment = (segment, roundOption) => {
  const result = new Array(segment.length);
  for (let i = 0; i < segment.length; i += 1) result[i] = i === 0 ? segment[0] : roundTo(segment[i], roundOption);
  return result;
};
var segmentStringLength = (segment) => {
  let length = String(segment[0]).length;
  for (let i = 1; i < segment.length; i += 1) length += String(segment[i]).length;
  return length;
};
var optimizePath = (pathInput, roundOption) => {
  const path = pathToAbsolute(pathInput);
  const round = typeof roundOption === "number" && roundOption >= 0 ? roundOption : 2;
  const optimParams = { ...paramsParser };
  const allPathCommands = [];
  let pathCommand = "M";
  let prevCommand = "Z";
  return iterate(path, (seg, i, lastX, lastY) => {
    optimParams.x = lastX;
    optimParams.y = lastY;
    let result = seg;
    pathCommand = seg[0];
    allPathCommands[i] = pathCommand;
    if (i) prevCommand = allPathCommands[i - 1];
    const normalizedSegment = normalizeSegment(seg, optimParams, i ? prevCommand : null);
    if (i) {
      const shortSegment = shortenSegment(seg, normalizedSegment, optimParams, prevCommand);
      const absSegment = roundSegment(shortSegment, round);
      const absLength = segmentStringLength(absSegment);
      const relativeSegment = relativizeSegment(shortSegment, i, lastX, lastY);
      const relSegment = roundSegment(relativeSegment, round);
      result = absLength < segmentStringLength(relSegment) ? absSegment : relSegment;
    }
    const seglen = normalizedSegment.length;
    optimParams.x1 = +normalizedSegment[seglen - 2];
    optimParams.y1 = +normalizedSegment[seglen - 1];
    if (normalizedSegment[0] === "C" || normalizedSegment[0] === "Q") {
      optimParams.x2 = +normalizedSegment[seglen - 4];
      optimParams.y2 = +normalizedSegment[seglen - 3];
    } else {
      optimParams.x2 = null;
      optimParams.y2 = null;
    }
    return result;
  });
};
var getOffsetNodes = (measures, steps) => {
  const nodes = [];
  for (const measure of measures) {
    const command = measure.geometry[0];
    if (command === "M") continue;
    if (measure.length <= 0) continue;
    const isFirst = nodes.length === 0;
    if (command === "L" || command === "Z") {
      const dx = measure.endX - measure.startX;
      const dy = measure.endY - measure.startY;
      const length = Math.sqrt(dx * dx + dy * dy);
      const tx = dx / length;
      const ty = dy / length;
      nodes.push({
        x: measure.startX,
        y: measure.startY,
        tx,
        ty,
        corner: !isFirst
      });
      nodes.push({
        x: measure.endX,
        y: measure.endY,
        tx,
        ty,
        corner: false
      });
      continue;
    }
    for (let i = 0; i <= steps; i += 1) {
      const frame = getSegmentFrame(measure.geometry, measure.startX, measure.startY, measure.endX, measure.endY, measure.length * i / steps, measure.length);
      nodes.push({
        x: frame.point.x,
        y: frame.point.y,
        tx: frame.tangent.x,
        ty: frame.tangent.y,
        corner: !isFirst && i === 0
      });
    }
  }
  const last = measures[measures.length - 1];
  if (nodes.length && last && last.geometry[0] === "Z") {
    const first = nodes[0];
    nodes.push({
      x: first.x,
      y: first.y,
      tx: first.tx,
      ty: first.ty,
      corner: true
    });
  }
  return nodes;
};
var arcStep = Math.PI / 8;
var signedTurn = (from, to) => {
  const dot2 = from.tx * to.tx + from.ty * to.ty;
  const cross = from.tx * to.ty - from.ty * to.tx;
  return Math.atan2(cross, dot2);
};
var intersectLines = (x1, y1, dx1, dy1, x2, y2, dx2, dy2) => {
  const denominator = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denominator) < 1e-12) return null;
  const ratio = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / denominator;
  return [x1 + dx1 * ratio, y1 + dy1 * ratio];
};
var getJoinPoints = (cornerX, cornerY, from, to, distance2, join, miterLimit) => {
  if (join === "round") {
    const turn = signedTurn(from, to);
    const startAngle = Math.atan2(from.y - cornerY, from.x - cornerX);
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / arcStep));
    const points = [];
    for (let i = 1; i < steps; i += 1) {
      const angle = startAngle + turn * i / steps;
      points.push([cornerX + Math.cos(angle) * distance2, cornerY + Math.sin(angle) * distance2]);
    }
    return points;
  }
  if (join === "miter") {
    const miter = intersectLines(from.x, from.y, from.tx, from.ty, to.x, to.y, to.tx, to.ty);
    if (miter) {
      if (Math.hypot(miter[0] - cornerX, miter[1] - cornerY) <= miterLimit * distance2) return [miter];
    }
  }
  return [];
};
var getCapPoints = (centerX, centerY, from, to, distance2, cap, extensionX, extensionY) => {
  if (cap === "butt") return [];
  if (cap === "square") return [[from[0] + extensionX * distance2, from[1] + extensionY * distance2], [to[0] + extensionX * distance2, to[1] + extensionY * distance2]];
  const startAngle = Math.atan2(from[1] - centerY, from[0] - centerX);
  const sweep = -Math.PI;
  const steps = Math.max(1, Math.ceil(Math.abs(sweep) / arcStep));
  const points = [];
  for (let i = 1; i < steps; i += 1) {
    const angle = startAngle + sweep * i / steps;
    points.push([centerX + Math.cos(angle) * distance2, centerY + Math.sin(angle) * distance2]);
  }
  return points;
};
var sides = [
  "left",
  "right",
  "both"
];
var joins = [
  "round",
  "miter",
  "bevel"
];
var caps = [
  "butt",
  "square",
  "round"
];
var resolveOptions = (options) => {
  const { side = "left", join = "miter", miterLimit = 4, cap = "butt", steps = 16, precision = 4 } = options;
  if (!sides.includes(side)) throw TypeError(`${error}: side must be one of "left", "right" or "both"`);
  if (!joins.includes(join)) throw TypeError(`${error}: join must be one of "round", "miter" or "bevel"`);
  if (!caps.includes(cap)) throw TypeError(`${error}: cap must be one of "butt", "square" or "round"`);
  if (typeof miterLimit !== "number" || !Number.isFinite(miterLimit) || miterLimit <= 0) throw TypeError(`${error}: miterLimit must be a positive number`);
  if (!Number.isInteger(steps) || steps < 1) throw TypeError(`${error}: steps must be an integer greater than 0`);
  if (!Number.isInteger(precision) || precision < 0) throw TypeError(`${error}: precision must be an integer of 0 or more`);
  return {
    side,
    join,
    miterLimit,
    cap,
    steps,
    precision
  };
};
var groupSubPaths = (measures) => {
  const groups = [];
  let group = [];
  for (const measure of measures) {
    if (measure.geometry[0] === "M" && group.length) {
      groups.push(group);
      group = [];
    }
    group.push(measure);
  }
  if (group.length) groups.push(group);
  return groups;
};
var buildSidePolyline = (nodes, side, distance2, options, closed) => {
  const { join, miterLimit } = options;
  const offsets = nodes.map((node) => ({
    x: node.x - side * node.ty * distance2,
    y: node.y + side * node.tx * distance2,
    tx: node.tx,
    ty: node.ty
  }));
  const points = [[offsets[0].x, offsets[0].y]];
  for (let i = 1; i < offsets.length; i += 1) {
    const from = offsets[i - 1];
    const to = offsets[i];
    let trimmed = false;
    if (nodes[i].corner) {
      const turn = signedTurn(from, to);
      if (Math.abs(turn) > 1e-9) {
        if (side * turn < 0) points.push(...getJoinPoints(nodes[i].x, nodes[i].y, from, to, distance2, join, miterLimit));
        else {
          const intersection = intersectLines(from.x, from.y, from.tx, from.ty, to.x, to.y, to.tx, to.ty);
          if (intersection) {
            points[points.length - 1] = intersection;
            if (closed && i === offsets.length - 1) points[0] = intersection;
            trimmed = true;
          }
        }
      }
    }
    if (!trimmed) {
      const point = [to.x, to.y];
      if (!samePoint(points[points.length - 1], point)) points.push(point);
    }
  }
  return points;
};
var samePoint = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
var roundCoordinate = (value, precision) => cleanZero(roundTo(value, precision));
var toSegments$1 = (points, closed, precision) => {
  const last = points[points.length - 1];
  const list = closed && points.length > 1 && samePoint(points[0], last) ? points.slice(0, -1) : points;
  const segments = [];
  if (!list.length) return segments;
  segments.push([
    "M",
    roundCoordinate(list[0][0], precision),
    roundCoordinate(list[0][1], precision)
  ]);
  for (let i = 1; i < list.length; i += 1) segments.push([
    "L",
    roundCoordinate(list[i][0], precision),
    roundCoordinate(list[i][1], precision)
  ]);
  if (closed) segments.push(["Z"]);
  return segments;
};
var offsetPath = (pathInput, distance2, options) => {
  if (typeof distance2 !== "number" || !Number.isFinite(distance2)) throw TypeError(`${error}: distance must be a number`);
  if (distance2 < 0) throw TypeError(`${error}: distance must be a positive number`);
  const resolved = resolveOptions(options ?? {});
  if (distance2 === 0) return parsePathString(pathInput);
  const measures = measureSegments(pathInput);
  const groups = groupSubPaths(measures);
  const result = [];
  for (const group of groups) {
    const nodes = getOffsetNodes(group, resolved.steps);
    const last = group[group.length - 1];
    const closed = Boolean(last && last.geometry[0] === "Z");
    if (!nodes.length) {
      const first = group[0];
      result.push([
        "M",
        first.endX,
        first.endY
      ]);
      continue;
    }
    if (resolved.side === "both") {
      const left = buildSidePolyline(nodes, 1, distance2, resolved, closed);
      const right = buildSidePolyline(nodes, -1, distance2, resolved, closed);
      if (closed) {
        const leftArea = Math.abs(polygonArea(left));
        const rightArea = Math.abs(polygonArea(right));
        const outer = leftArea >= rightArea ? left : right;
        const inner = leftArea >= rightArea ? right : left;
        result.push(...toSegments$1(outer, true, resolved.precision));
        result.push(...toSegments$1([...inner].reverse(), true, resolved.precision));
        continue;
      }
      const start = nodes[0];
      const end = nodes[nodes.length - 1];
      const endCap = getCapPoints(end.x, end.y, left[left.length - 1], right[right.length - 1], distance2, resolved.cap, end.tx, end.ty);
      const startCap = getCapPoints(start.x, start.y, right[0], left[0], distance2, resolved.cap, -start.tx, -start.ty);
      const ring = [
        ...left,
        ...endCap,
        ...[...right].reverse(),
        ...startCap
      ];
      result.push(...toSegments$1(ring, true, resolved.precision));
      continue;
    }
    const side = resolved.side === "left" ? 1 : -1;
    const polyline = buildSidePolyline(nodes, side, distance2, resolved, closed);
    result.push(...toSegments$1(polyline, closed, resolved.precision));
  }
  return result;
};
var joinPath = (pathA, pathB) => {
  const first = pathToAbsolute(parsePathString(pathA));
  const second = pathToAbsolute(parsePathString(pathB));
  return [...first, ...second];
};
var reverseSubPath$1 = (absolutePath) => {
  const normalizedPath = normalizePath(absolutePath);
  const pLen = absolutePath.length;
  const isClosed = absolutePath[pLen - 1][0] === "Z";
  const endPoints = [];
  let endX = 0;
  let endY = 0;
  let subX = 0;
  let subY = 0;
  for (const seg of normalizedPath) {
    if (seg[0] === "M") {
      subX = +seg[1];
      subY = +seg[2];
      endX = subX;
      endY = subY;
    } else if (seg[0] === "Z") {
      endX = subX;
      endY = subY;
    } else {
      endX = +seg[seg.length - 2];
      endY = +seg[seg.length - 1];
    }
    endPoints.push([endX, endY]);
  }
  const reversedPath = iterate(absolutePath, (segment, i) => {
    const normalizedSegment = normalizedPath[i];
    const prevSeg = i && absolutePath[i - 1];
    const prevCommand = prevSeg && prevSeg[0];
    const nextSeg = absolutePath[i + 1];
    const nextCommand = nextSeg && nextSeg[0];
    const pathCommand = segment[0];
    const [x, y] = endPoints[i ? i - 1 : pLen - 1];
    let result = segment;
    switch (pathCommand) {
      case "M":
        result = isClosed ? ["Z"] : [
          pathCommand,
          x,
          y
        ];
        break;
      case "A":
        result = [
          pathCommand,
          segment[1],
          segment[2],
          segment[3],
          segment[4],
          segment[5] === 1 ? 0 : 1,
          x,
          y
        ];
        break;
      case "C":
        if (nextSeg && nextCommand === "S") result = [
          "S",
          segment[1],
          segment[2],
          x,
          y
        ];
        else result = [
          pathCommand,
          segment[3],
          segment[4],
          segment[1],
          segment[2],
          x,
          y
        ];
        break;
      case "S":
        if (nextSeg && nextCommand === "S") result = [
          pathCommand,
          normalizedSegment[1],
          normalizedSegment[2],
          x,
          y
        ];
        else result = [
          "C",
          normalizedSegment[3],
          normalizedSegment[4],
          normalizedSegment[1],
          normalizedSegment[2],
          x,
          y
        ];
        break;
      case "Q":
        if (nextSeg && nextCommand === "T") result = [
          "T",
          x,
          y
        ];
        else result = [
          pathCommand,
          segment[1],
          segment[2],
          x,
          y
        ];
        break;
      case "T": {
        const prevIsQuad = Boolean(prevCommand && "QT".includes(prevCommand));
        if (Boolean(nextSeg && nextCommand === "T") || !prevIsQuad && !Boolean(nextSeg && nextCommand === "Q")) result = [
          pathCommand,
          x,
          y
        ];
        else result = [
          "Q",
          normalizedSegment[1],
          normalizedSegment[2],
          x,
          y
        ];
        break;
      }
      case "Z":
        result = [
          "M",
          x,
          y
        ];
        break;
      case "H":
        result = [pathCommand, x];
        break;
      case "V":
        result = [pathCommand, y];
        break;
      default:
        result = [pathCommand].concat(segment.slice(1, -2), x, y);
    }
    return result;
  });
  return isClosed ? reversedPath.reverse() : [reversedPath[0]].concat(reversedPath.slice(1).reverse());
};
var reversePath = (pathInput) => {
  const absolutePath = pathToAbsolute(pathInput);
  const subPaths = [];
  let subPath = [];
  for (const segment of absolutePath) {
    if (segment[0] === "M" && subPath.length) {
      subPaths.push(subPath);
      subPath = [];
    }
    subPath.push(segment);
  }
  if (subPath.length) subPaths.push(subPath);
  const reversed = subPaths.map((path) => reverseSubPath$1(path));
  return reversed.length === 1 ? reversed[0] : reversed.flat();
};
var splitPath = (pathInput) => {
  const composite = [];
  const segments = parsePathString(pathInput);
  let path = [];
  let pi = -1;
  let x = 0;
  let y = 0;
  let mx = 0;
  let my = 0;
  iterate(segments, (seg, _index, prevX, prevY) => {
    const cmd = seg[0];
    const absCommand = cmd.toUpperCase();
    const isRelative = cmd === cmd.toLowerCase();
    const values = seg.slice(1);
    if (absCommand === "M") {
      pi += 1;
      [x, y] = values;
      x += isRelative ? prevX : 0;
      y += isRelative ? prevY : 0;
      mx = x;
      my = y;
      path = [[
        "M",
        x,
        y
      ]];
    } else {
      if (absCommand === "Z") {
        x = mx;
        y = my;
      } else if (absCommand === "H") {
        [, x] = seg;
        x += isRelative ? prevX : 0;
      } else if (absCommand === "V") {
        [, y] = seg;
        y += isRelative ? prevY : 0;
      } else {
        [x, y] = seg.slice(-2);
        x += isRelative ? prevX : 0;
        y += isRelative ? prevY : 0;
      }
      path.push(absolutizeSegment(seg, _index, prevX, prevY));
    }
    composite[pi] = path;
  });
  return composite;
};
var reverseSubPath = (pathInput, index) => {
  const subPaths = splitPath(pathInput);
  if (!Number.isInteger(index) || index < 0 || index >= subPaths.length) throw TypeError(`${error}: index must be a number within the range of the sub-paths`);
  const reversed = reversePath(subPaths[index]);
  return [
    ...subPaths.slice(0, index),
    reversed,
    ...subPaths.slice(index + 1)
  ].flat();
};
var getSVGMatrix = (transform) => {
  let matrix = new CSSMatrix();
  const [originX, originY] = transform.origin ?? defaultOptions.origin;
  const { translate, rotate, skew, scale: scale2 } = transform;
  if (Array.isArray(translate) && translate.length >= 2 && translate.every((x) => !Number.isNaN(+x)) && translate.some((x) => x !== 0)) matrix = matrix.translate(...translate);
  else if (typeof translate === "number" && !Number.isNaN(translate)) matrix = matrix.translate(translate);
  if (rotate || skew || scale2) {
    matrix = matrix.translate(originX, originY);
    if (Array.isArray(rotate) && rotate.length >= 2 && rotate.every((x) => !Number.isNaN(+x)) && rotate.some((x) => x !== 0)) matrix = matrix.rotate(...rotate);
    else if (typeof rotate === "number" && !Number.isNaN(rotate)) matrix = matrix.rotate(rotate);
    if (Array.isArray(skew) && skew.length === 2 && skew.every((x) => !Number.isNaN(+x)) && skew.some((x) => x !== 0)) {
      matrix = skew[0] ? matrix.skewX(skew[0]) : matrix;
      matrix = skew[1] ? matrix.skewY(skew[1]) : matrix;
    } else if (typeof skew === "number" && !Number.isNaN(skew)) matrix = matrix.skewX(skew);
    if (Array.isArray(scale2) && scale2.length >= 2 && scale2.every((x) => !Number.isNaN(+x)) && scale2.some((x) => x !== 1)) matrix = matrix.scale(...scale2);
    else if (typeof scale2 === "number" && !Number.isNaN(scale2)) matrix = matrix.scale(scale2);
    matrix = matrix.translate(-originX, -originY);
  }
  return matrix;
};
var translatePoint = (cssm, v) => {
  if (cssm.is2D) return [
    cssm.a * v[0] + cssm.c * v[1] + cssm.e * v[3],
    cssm.b * v[0] + cssm.d * v[1] + cssm.f * v[3],
    0,
    1
  ];
  let m = CSSMatrix.Translate(v[0], v[1], v[2]);
  [, , , m.m44] = v;
  m = cssm.multiply(m);
  return [
    m.m41,
    m.m42,
    m.m43,
    m.m44
  ];
};
var projection2d = (m, point2D, origin) => {
  const [originX, originY, originZ] = origin;
  const [x, y, z] = translatePoint(m, [
    point2D[0],
    point2D[1],
    0,
    1
  ]);
  const relativePositionX = x - originX;
  const relativePositionY = y - originY;
  const relativePositionZ = z - originZ;
  const numerator = Math.abs(originZ);
  const denominator = Math.abs(relativePositionZ);
  const factor = numerator === 0 || denominator === 0 ? 1 : numerator / denominator;
  return [relativePositionX * factor + originX, relativePositionY * factor + originY];
};
var transform2D = (path, a, b, c, d, e, f, originX, originY) => {
  const result = [];
  let x = 0;
  let y = 0;
  let lx = 0;
  let ly = 0;
  let ox = 0;
  let oy = 0;
  let omx = 0;
  let omy = 0;
  for (let i = 0, len = path.length; i < len; i += 1) {
    const seg = path[i];
    const pathCommand = seg[0];
    const commandCode = pathCommand.charCodeAt(0);
    const isRelative = commandCode >= 97;
    const absCommand = isRelative ? String.fromCharCode(commandCode - 32) : pathCommand;
    const outCommand = absCommand;
    if (absCommand === "Z") {
      result.push(["Z"]);
      ox = omx;
      oy = omy;
      continue;
    }
    if (absCommand === "V") {
      const absY = seg[1] + (isRelative ? oy : 0);
      lx = a * ox + c * absY + e - originX + originX;
      ly = b * ox + d * absY + f - originY + originY;
      if (x !== lx && y !== ly) result.push([
        "L",
        lx,
        ly
      ]);
      else if (y === ly) result.push(["H", lx]);
      else if (x === lx) result.push(["V", ly]);
      else result.push([
        "L",
        ox,
        absY
      ]);
      oy = absY;
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "H") {
      const absX = seg[1] + (isRelative ? ox : 0);
      lx = a * absX + c * oy + e - originX + originX;
      ly = b * absX + d * oy + f - originY + originY;
      if (x !== lx && y !== ly) result.push([
        "L",
        lx,
        ly
      ]);
      else if (y === ly) result.push(["H", lx]);
      else if (x === lx) result.push(["V", ly]);
      else result.push([
        "L",
        absX,
        oy
      ]);
      ox = absX;
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "A") {
      const absX = seg[6] + (isRelative ? ox : 0);
      const absY = seg[7] + (isRelative ? oy : 0);
      const cubics = arcToCubic(ox, oy, seg[1], seg[2], seg[3], seg[4], seg[5], absX, absY);
      const cubicsLen = cubics.length;
      let k = 0;
      if (cubicsLen > 0) do {
        const piece = ["C"];
        const end = k + 6;
        for (let j = k; j < end; j += 2) {
          lx = a * cubics[j] + c * cubics[j + 1] + e - originX + originX;
          ly = b * cubics[j] + d * cubics[j + 1] + f - originY + originY;
          piece.push(lx, ly);
        }
        result.push(piece);
        k = end;
      } while (k < cubicsLen);
      else result.push(["C"]);
      if (cubicsLen > 0) {
        ox = cubics[cubicsLen - 2];
        oy = cubics[cubicsLen - 1];
      } else {
        ox = absX;
        oy = absY;
      }
      x = lx;
      y = ly;
      continue;
    }
    if (absCommand === "L") {
      const absX = seg[1] + (isRelative ? ox : 0);
      const absY = seg[2] + (isRelative ? oy : 0);
      lx = a * absX + c * absY + e - originX + originX;
      ly = b * absX + d * absY + f - originY + originY;
      if (x !== lx && y !== ly) result.push([
        "L",
        lx,
        ly
      ]);
      else if (y === ly) result.push(["H", lx]);
      else if (x === lx) result.push(["V", ly]);
      else result.push([
        "L",
        absX,
        absY
      ]);
      ox = absX;
      oy = absY;
      x = lx;
      y = ly;
      continue;
    }
    {
      const piece = [outCommand];
      const segLen = seg.length;
      for (let j = 1; j < segLen; j += 2) {
        const absX = seg[j] + (isRelative ? ox : 0);
        const absY = seg[j + 1] + (isRelative ? oy : 0);
        lx = a * absX + c * absY + e - originX + originX;
        ly = b * absX + d * absY + f - originY + originY;
        piece.push(lx, ly);
      }
      result.push(piece);
      ox = seg[segLen - 2] + (isRelative ? ox : 0);
      oy = seg[segLen - 1] + (isRelative ? oy : 0);
      if (absCommand === "M") {
        omx = ox;
        omy = oy;
      }
      x = lx;
      y = ly;
    }
  }
  return result;
};
var transformPath = (pathInput, transform) => {
  const path = parsePathString(pathInput);
  const transformProps = transform && Object.keys(transform);
  if (!transform || transformProps && !transformProps.length) return path.slice(0);
  const origin = (transform.origin ?? defaultOptions.origin).slice(0);
  const matrixInstance = getSVGMatrix({
    ...transform,
    origin
  });
  if (matrixInstance.isIdentity) return path.slice(0);
  if (matrixInstance.is2D) return transform2D(path, matrixInstance.a, matrixInstance.b, matrixInstance.c, matrixInstance.d, matrixInstance.e, matrixInstance.f, origin[0], origin[1]);
  let x = 0;
  let y = 0;
  let lx = 0;
  let ly = 0;
  let j = 0;
  let jj = 0;
  return iterate(path, (seg, index, lastX, lastY) => {
    const [pathCommand] = seg;
    const absCommand = pathCommand.toUpperCase();
    const absoluteSegment = absCommand !== pathCommand ? absolutizeSegment(seg, index, lastX, lastY) : seg.slice(0);
    let result = absCommand === "A" ? ["C"].concat(arcToCubic(lastX, lastY, absoluteSegment[1], absoluteSegment[2], absoluteSegment[3], absoluteSegment[4], absoluteSegment[5], absoluteSegment[6], absoluteSegment[7])) : absCommand === "V" ? [
      "L",
      lastX,
      absoluteSegment[1]
    ] : absCommand === "H" ? [
      "L",
      absoluteSegment[1],
      lastY
    ] : absoluteSegment;
    if (result[0] === "C" && result.length > 7) {
      const tempSegment = result.slice(0, 7);
      path.splice(index + 1, 0, ["C"].concat(result.slice(7)));
      result = tempSegment;
    }
    if (result[0] === "L") {
      [lx, ly] = projection2d(matrixInstance, [result[1], result[2]], origin);
      if (x !== lx && y !== ly) result = [
        "L",
        lx,
        ly
      ];
      else if (y === ly) result = ["H", lx];
      else if (x === lx) result = ["V", ly];
    } else for (j = 1, jj = result.length; j < jj; j += 2) {
      [lx, ly] = projection2d(matrixInstance, [+result[j], +result[j + 1]], origin);
      result[j] = lx;
      result[j + 1] = ly;
    }
    x = lx;
    y = ly;
    return result;
  });
};
var reverseCurve = (path) => {
  const rotatedCurve = path.slice(1).map((x, i, curveOnly) => !i ? path[0].slice(1).concat(x.slice(1)) : curveOnly[i - 1].slice(-2).concat(x.slice(1))).map((x) => x.map((_, i) => x[x.length - i - 2 * (1 - i % 2)])).reverse();
  return [["M"].concat(rotatedCurve[0].slice(0, 2))].concat(rotatedCurve.map((x) => ["C"].concat(x.slice(2))));
};
var roundPath = (path, roundOption) => {
  let { round } = defaultOptions;
  round = roundOption === "off" ? roundOption : typeof roundOption === "number" && roundOption >= 0 ? roundOption : typeof round === "number" && round >= 0 ? round : "off";
  if (round === "off") return path.slice(0);
  return iterate(path.slice(0), (segment) => {
    return roundSegment(segment, round);
  });
};
var splitSubPaths = (path) => {
  const result = [];
  let current = [];
  for (const segment of path) if (segment[0] === "M") {
    if (current.length) result.push(current);
    current = [segment];
  } else current.push(segment);
  if (current.length) result.push(current);
  return result;
};
var sampleCount = (length, step) => Math.max(2, Math.ceil(length / step));
var samplePath = (path, step) => {
  const { measures } = buildPathLengthTable(path);
  const samples = [];
  for (const measure of measures) {
    const { geometry: segment, startX, startY, endX, endY, length } = measure;
    const command = segment[0];
    if (command === "Z") {
      samples.push({
        x: endX,
        y: endY
      });
      continue;
    }
    if (command === "M" || command === "L") samples.push({
      x: endX,
      y: endY
    });
    else if (command === "C") {
      const count = sampleCount(length, step);
      const coords = [
        startX,
        startY,
        segment[1],
        segment[2],
        segment[3],
        segment[4],
        endX,
        endY
      ];
      for (let i = 1; i < count; i += 1) samples.push(getPointAtCubicSegmentLength(coords, i / count));
      samples.push({
        x: endX,
        y: endY
      });
    } else if (command === "Q") {
      const count = sampleCount(length, step);
      const coords = [
        startX,
        startY,
        segment[1],
        segment[2],
        endX,
        endY
      ];
      for (let i = 1; i < count; i += 1) samples.push(getPointAtQuadSegmentLength(coords, i / count));
      samples.push({
        x: endX,
        y: endY
      });
    } else {
      const rx = segment[1];
      const ry = segment[2];
      const angle = segment[3];
      if (rx === 0 || ry === 0) {
        samples.push({
          x: endX,
          y: endY
        });
        continue;
      }
      const { center, rx: radiusX, ry: radiusY, startAngle, endAngle } = getArcProps(startX, startY, rx, ry, angle, segment[4], segment[5], endX, endY);
      const count = sampleCount(length, step);
      const alpha = (angle % 360 + 360) % 360 * (Math.PI / 180);
      const sweep = endAngle - startAngle;
      for (let i = 1; i < count; i += 1) {
        const [x, y] = arcPoint(center.x, center.y, radiusX, radiusY, alpha, startAngle + sweep * i / count);
        samples.push({
          x,
          y
        });
      }
      samples.push({
        x: endX,
        y: endY
      });
    }
  }
  return samples;
};
var douglasPeucker = (points, tolerance) => {
  if (points.length < 3) return points.map((_point, index) => index);
  const keep = points.map(() => false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack = [0, points.length - 1];
  while (stack.length) {
    const last = stack.pop();
    const first = stack.pop();
    const start = points[first];
    const end = points[last];
    let maxDistance = 0;
    let index = -1;
    for (let i = first + 1; i < last; i += 1) {
      const distance2 = distanceToSegment(points[i], start, end);
      if (distance2 > maxDistance) {
        maxDistance = distance2;
        index = i;
      }
    }
    if (index === -1 || maxDistance <= tolerance) continue;
    keep[index] = true;
    const span = last - first;
    const edge = span >> 3;
    if (span > 8 && (index - first < edge || last - index < edge)) {
      const middle = first + (span >> 1);
      keep[middle] = true;
      if (index < middle) stack.push(middle, last, index, middle, first, index);
      else stack.push(index, last, middle, index, first, middle);
    } else stack.push(index, last, first, index);
  }
  return points.map((_point, index) => index).filter((index) => keep[index]);
};
var MAX_ITERATIONS = 4;
var subtract = (a, b) => ({
  x: a.x - b.x,
  y: a.y - b.y
});
var add = (a, b) => ({
  x: a.x + b.x,
  y: a.y + b.y
});
var scale = (point, value) => ({
  x: point.x * value,
  y: point.y * value
});
var dot = (a, b) => a.x * b.x + a.y * b.y;
var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var normalize = (point) => {
  const length = Math.hypot(point.x, point.y);
  return length ? scale(point, 1 / length) : {
    x: 0,
    y: 0
  };
};
var negate = (point) => ({
  x: -point.x,
  y: -point.y
});
var chordParameters = (points) => {
  const parameters = [0];
  for (let i = 1; i < points.length; i += 1) parameters.push(parameters[i - 1] + distance(points[i - 1], points[i]));
  const total = parameters[parameters.length - 1];
  return parameters.map((parameter) => parameter / total);
};
var evaluate = (curve, t) => {
  const u = 1 - t;
  return add(add(scale(curve[0], u ** 3), scale(curve[1], 3 * u * u * t)), add(scale(curve[2], 3 * u * t * t), scale(curve[3], t ** 3)));
};
var generateCurve = (points, parameters, leftTangent, rightTangent) => {
  const first = points[0];
  const last = points[points.length - 1];
  const segmentLength2 = distance(first, last);
  if (points.length === 2) {
    const handle = segmentLength2 / 3;
    return [
      first,
      add(first, scale(leftTangent, handle)),
      add(last, scale(rightTangent, handle)),
      last
    ];
  }
  let c00 = 0;
  let c01 = 0;
  let c11 = 0;
  let x0 = 0;
  let x1 = 0;
  for (let i = 0; i < points.length; i += 1) {
    const t = parameters[i];
    const u = 1 - t;
    const b0 = u ** 3;
    const b1 = 3 * u * u * t;
    const b2 = 3 * u * t * t;
    const b3 = t ** 3;
    const a0 = scale(leftTangent, b1);
    const a1 = scale(rightTangent, b2);
    const tmp = subtract(points[i], add(scale(first, b0 + b1), scale(last, b2 + b3)));
    c00 += dot(a0, a0);
    c01 += dot(a0, a1);
    c11 += dot(a1, a1);
    x0 += dot(a0, tmp);
    x1 += dot(a1, tmp);
  }
  const determinant = c00 * c11 - c01 * c01;
  let alphaLeft = determinant ? (x0 * c11 - x1 * c01) / determinant : 0;
  let alphaRight = determinant ? (c00 * x1 - c01 * x0) / determinant : 0;
  const epsilon = 1e-6 * segmentLength2;
  if (alphaLeft < epsilon || alphaRight < epsilon) {
    alphaLeft = segmentLength2 / 3;
    alphaRight = alphaLeft;
  }
  return [
    first,
    add(first, scale(leftTangent, alphaLeft)),
    add(last, scale(rightTangent, alphaRight)),
    last
  ];
};
var findMaxError = (points, curve, parameters) => {
  let error2 = 0;
  let split = points.length >> 1;
  for (let i = 1; i < points.length - 1; i += 1) {
    const point = evaluate(curve, parameters[i]);
    const current = (point.x - points[i].x) ** 2 + (point.y - points[i].y) ** 2;
    if (current > error2) {
      error2 = current;
      split = i;
    }
  }
  return {
    error: error2,
    split
  };
};
var refineParameter = (curve, point, parameter) => {
  const t = parameter;
  const u = 1 - t;
  const q = evaluate(curve, t);
  const q1 = add(add(scale(subtract(curve[1], curve[0]), 3 * u * u), scale(subtract(curve[2], curve[1]), 6 * u * t)), scale(subtract(curve[3], curve[2]), 3 * t * t));
  const q2 = add(scale(add(subtract(curve[2], scale(curve[1], 2)), curve[0]), 6 * u), scale(add(subtract(curve[3], scale(curve[2], 2)), curve[1]), 6 * t));
  const difference = subtract(q, point);
  const denominator = dot(q1, q1) + dot(q2, difference);
  return denominator ? t - dot(q1, difference) / denominator : t;
};
var reparameterize = (curve, points, parameters) => parameters.map((parameter, index) => index === 0 || index === points.length - 1 ? parameter : refineParameter(curve, points[index], parameter));
var toSegments = (curves) => curves.map((curve) => [
  "C",
  curve[1].x,
  curve[1].y,
  curve[2].x,
  curve[2].y,
  curve[3].x,
  curve[3].y
]);
var fitCubic = (points, tolerance) => {
  const error2 = tolerance * tolerance;
  const curves = [];
  const fit = (range, leftTangent, rightTangent) => {
    const parameters = chordParameters(range);
    let curve = generateCurve(range, parameters, leftTangent, rightTangent);
    let maximum = findMaxError(range, curve, parameters);
    if (maximum.error <= error2 || range.length === 2) {
      curves.push(curve);
      return;
    }
    let currentParameters = parameters;
    for (let i = 0; i < MAX_ITERATIONS; i += 1) {
      currentParameters = reparameterize(curve, range, currentParameters);
      curve = generateCurve(range, currentParameters, leftTangent, rightTangent);
      maximum = findMaxError(range, curve, currentParameters);
      if (maximum.error <= error2) {
        curves.push(curve);
        return;
      }
    }
    const split = maximum.split;
    const centerTangent = normalize(subtract(range[split - 1], range[split + 1]));
    fit(range.slice(0, split + 1), leftTangent, centerTangent);
    fit(range.slice(split), negate(centerTangent), rightTangent);
  };
  fit(points, normalize(subtract(points[1], points[0])), normalize(subtract(points[points.length - 2], points[points.length - 1])));
  return toSegments(curves);
};
var defaultTolerance = 1;
var MAX_SAMPLES = 2e4;
var SAMPLE_SHARE = 16;
var ACCEPTANCE = 0.8;
var simplifyPath = (pathInput, options) => {
  const tolerance = typeof options === "number" ? options : options?.tolerance ?? defaultTolerance;
  if (!Number.isFinite(tolerance) || tolerance <= 0) throw new TypeError(`${error}: tolerance must be a positive number`);
  const normalized = normalizePath(pathInput);
  if (!normalized.length) return [];
  const result = [];
  for (const subPath of splitSubPaths(normalized)) {
    const closed = subPath[subPath.length - 1][0] === "Z";
    const straight = subPath.slice(1).every((segment) => segment[0] === "L" || segment[0] === "Z" || segment[0] === "A" && (segment[1] === 0 || segment[2] === 0));
    const { totalLength } = buildPathLengthTable(subPath);
    const step = Math.max(tolerance / SAMPLE_SHARE, totalLength / MAX_SAMPLES);
    const samples = samplePath(subPath, step);
    const start = samples[0];
    if (straight) {
      const kept = douglasPeucker(samples, tolerance * ACCEPTANCE);
      result.push([
        "M",
        start.x,
        start.y
      ]);
      const end = closed ? kept.length - 1 : kept.length;
      for (let i = 1; i < end; i += 1) {
        const point = samples[kept[i]];
        result.push([
          "L",
          point.x,
          point.y
        ]);
      }
      if (closed) result.push(["Z"]);
      continue;
    }
    const originalCount = subPath.length - 1 - (closed ? 1 : 0);
    const points = samples.filter((point, index) => index === 0 || point.x !== samples[index - 1].x || point.y !== samples[index - 1].y);
    const curves = originalCount > 1 && points.length > 1 ? fitCubic(points, tolerance * ACCEPTANCE) : [];
    if (!curves.length || curves.length >= originalCount) {
      result.push(...subPath);
      continue;
    }
    result.push([
      "M",
      start.x,
      start.y
    ], ...curves);
    if (closed) result.push(["Z"]);
  }
  return result;
};
var fixPath = (pathInput) => {
  const pathArray = parsePathString(pathInput);
  if (isClosedPath(pathArray)) {
    const normalArray = normalizePath(pathArray);
    const length = pathArray.length;
    const segBeforeZ = length - 2;
    const [mx, my] = normalArray[0].slice(1);
    const [x, y] = normalArray[segBeforeZ].slice(-2);
    if (mx === x && my === y) pathArray.splice(length - 1, 1);
  }
  return pathArray;
};
function splitCubicSegment(x1, y1, x2, y2, x3, y3, x4, y4, t) {
  const [px01, py01] = midPoint([x1, y1], [x2, y2], t);
  const [px12, py12] = midPoint([x2, y2], [x3, y3], t);
  const [px23, py23] = midPoint([x3, y3], [x4, y4], t);
  const [cx0, cy0] = midPoint([px01, py01], [px12, py12], t);
  const [cx1, cy1] = midPoint([px12, py12], [px23, py23], t);
  const [px, py] = midPoint([cx0, cy0], [cx1, cy1], t);
  return [[
    x1,
    y1,
    px01,
    py01,
    cx0,
    cy0,
    px,
    py
  ], [
    px,
    py,
    cx1,
    cy1,
    px23,
    py23,
    x4,
    y4
  ]];
}
var pathToPolyline = (path) => {
  const normal = normalizePath(path);
  if (!isPolygonArray(normal) && !isPolylineArray(normal)) throw TypeError(`${error}: pathValue is not a polyline/polygon`);
  if (!isClosedPath(normal)) return normal;
  const result = [normal[0]];
  const [mx, my] = normal[0].slice(1);
  for (let i = 1; i < normal.length; i++) {
    const seg = normal[i];
    if (seg[0].toUpperCase() === "Z") result.push([
      "L",
      mx,
      my
    ]);
    else result.push(seg);
  }
  return result;
};
function splitLineToCount(x1, y1, x2, y2, count) {
  if (count <= 1) return [[
    x1,
    y1,
    x2,
    y2
  ]];
  const result = [];
  let currentX = x1;
  let currentY = y1;
  let i = 0;
  while (i < count) {
    const t = 1 / (count - i);
    const nextX = currentX + t * (x2 - currentX);
    const nextY = currentY + t * (y2 - currentY);
    result.push([
      currentX,
      currentY,
      nextX,
      nextY
    ]);
    currentX = nextX;
    currentY = nextY;
    i++;
  }
  return result;
}
function getPathSplits(path, target) {
  if (!Number.isFinite(target)) throw new TypeError(`${error}: target must be a finite number`);
  if (target < 2) throw new TypeError(`${error}: target must be >= 2`);
  const measures = measureSegments(path);
  const segmentCount = measures.length;
  if (!segmentCount) return [];
  const lengths = measures.map(({ length }) => length);
  const totalLength = lengths.reduce((total, length) => total + length, 0);
  if (!totalLength) return Array(segmentCount).fill(1);
  const effectiveTarget = Math.max(Math.floor(target), segmentCount);
  const idealSegLen = totalLength / effectiveTarget;
  const splits = Array(segmentCount).fill(1);
  let totalAllocated = 1;
  for (let i = 1; i < segmentCount; i += 1) {
    const segLen = lengths[i];
    const desired = segLen > idealSegLen ? Math.round(segLen / idealSegLen) : 1;
    splits[i] = desired;
    totalAllocated += desired;
  }
  let diff = effectiveTarget - totalAllocated;
  if (diff !== 0) {
    const candidates = [];
    for (let i = 1; i < segmentCount; i += 1) if (lengths[i] > 0) candidates.push([i, lengths[i]]);
    if (diff < 0) {
      candidates.sort((a, b) => a[1] - b[1]);
      while (diff < 0) {
        let changed = false;
        for (const [index] of candidates) if (splits[index] > 1) {
          splits[index] -= 1;
          diff += 1;
          changed = true;
          if (diff === 0) break;
        }
        if (!changed) break;
      }
    } else {
      candidates.sort((a, b) => b[1] - a[1]);
      while (diff > 0) for (const [index] of candidates) {
        splits[index] += 1;
        diff -= 1;
        if (diff === 0) break;
      }
    }
  }
  return splits;
}
function splitLinePathToCount(path, target) {
  if (path.length < 2 || target <= 1) return path;
  const splits = getPathSplits(path, target);
  let totalAdded = 0;
  const newPath = [path[0]];
  const pathLen = path.length;
  let currentX = path[0][1];
  let currentY = path[0][2];
  for (let i = 1; i < pathLen; i++) {
    const [endX, endY] = path[i].slice(1);
    const count = splits[i];
    if (count >= 1) {
      const subLines = splitLineToCount(currentX, currentY, endX, endY, count);
      for (const sub of subLines) {
        newPath.push([
          "L",
          sub[2],
          sub[3]
        ]);
        totalAdded++;
      }
    }
    currentX = endX;
    currentY = endY;
  }
  if (newPath.length !== target) console.warn(`${error}: requested ${target} segments, got ${newPath.length}. Adjusted on last segment.`);
  return newPath;
}
function splitCubicToCount(x1, y1, x2, y2, x3, y3, x4, y4, count) {
  if (count <= 1) return [[
    x1,
    y1,
    x2,
    y2,
    x3,
    y3,
    x4,
    y4
  ]];
  const result = [];
  let cx1 = x1;
  let cy1 = y1;
  let cx2 = x2;
  let cy2 = y2;
  let cx3 = x3;
  let cy3 = y3;
  let cx4 = x4;
  let cy4 = y4;
  let i = 0;
  while (i < count) {
    const t = 1 / (count - i);
    const [first, second] = splitCubicSegment(cx1, cy1, cx2, cy2, cx3, cy3, cx4, cy4, t);
    result.push(first);
    [cx1, cy1, cx2, cy2, cx3, cy3, cx4, cy4] = second;
    i++;
  }
  return result;
}
function splitCurvePathToCount(path, target) {
  if (path.length < 2 || target <= 1) return path;
  const splits = getPathSplits(path, target);
  let totalAdded = 0;
  const newPath = [path[0]];
  const pathLen = path.length;
  let currentX = path[0][1];
  let currentY = path[0][2];
  for (let i = 1; i < pathLen; i++) {
    const seg = path[i];
    const [endX, endY] = seg.slice(-2);
    const count = splits[i];
    if (count >= 1) {
      const subs = splitCubicToCount(currentX, currentY, seg[1], seg[2], seg[3], seg[4], seg[5], seg[6], count);
      for (const sub of subs) {
        newPath.push([
          "C",
          sub[2],
          sub[3],
          sub[4],
          sub[5],
          sub[6],
          sub[7]
        ]);
        totalAdded++;
      }
    }
    currentX = endX;
    currentY = endY;
  }
  if (newPath.length !== target) console.warn(`${error}: requested ${target} segments, got ${newPath.length}.`);
  return newPath;
}
function getRotation(a, idx) {
  const pathLen = a.length;
  const pointCount = pathLen - 1;
  const path = [];
  for (let i = 0; i < pathLen; i++) {
    let oldSegIdx = idx + i;
    let seg;
    if (i === 0 || a[oldSegIdx] && a[oldSegIdx][0] === "M") {
      seg = a[oldSegIdx];
      path.push(["M", ...seg.slice(-2)]);
      continue;
    }
    if (oldSegIdx >= pathLen) oldSegIdx -= pointCount;
    path.push(a[oldSegIdx]);
  }
  return path;
}
var getSegmentDistanceSquared = (a, b) => {
  let distance2 = 0;
  for (let i = 1; i < a.length; i += 1) {
    const delta = Number(a[i]) - Number(b[i]);
    distance2 += delta * delta;
  }
  return distance2;
};
var getStartDistanceSquared = (a, b) => {
  const dx = Number(a[a.length - 2]) - Number(b[b.length - 2]);
  const dy = Number(a[a.length - 1]) - Number(b[b.length - 1]);
  return dx * dx + dy * dy;
};
var getBestRotationIndex = (pathA, pathB) => {
  const pathLen = pathA.length;
  const pointCount = pathLen - 1;
  const firstTerms = [];
  const order = [];
  for (let idx = 0; idx < pathLen; idx++) {
    firstTerms.push(getStartDistanceSquared(pathA[idx], pathB[0]));
    order.push(idx);
  }
  order.sort((a, b) => {
    const first = firstTerms[a];
    const second = firstTerms[b];
    if (first < second) return -1;
    if (first > second) return 1;
    return a - b;
  });
  let bestIndex = 0;
  let minDistanceSq = Infinity;
  for (const idx of order) {
    let sumDistSq = firstTerms[idx];
    if (sumDistSq > minDistanceSq) continue;
    for (let i = 1; i < pathLen; i++) {
      const j = 1 + (idx + i - 1) % pointCount;
      sumDistSq += getSegmentDistanceSquared(pathA[j], pathB[i]);
      if (sumDistSq > minDistanceSq) break;
    }
    if (sumDistSq < minDistanceSq || sumDistSq === minDistanceSq && idx < bestIndex) {
      minDistanceSq = sumDistSq;
      bestIndex = idx;
    }
  }
  return bestIndex;
};
function getRotatedPath(pathA, pathB, computedRotations) {
  if (pathA.length !== pathB.length) throw new TypeError(error + ": paths must have the same number of segments after equalization");
  if (computedRotations) {
    let bestIndex = 0;
    let minDistanceSq = Infinity;
    for (let ri = 0; ri < computedRotations.length; ri++) {
      const rotation = computedRotations[ri];
      let sumDistSq = 0;
      for (let i = 0; i < rotation.length; i++) sumDistSq += getSegmentDistanceSquared(rotation[i], pathB[i]);
      if (sumDistSq < minDistanceSq) {
        minDistanceSq = sumDistSq;
        bestIndex = ri;
      }
    }
    return computedRotations[bestIndex];
  }
  return getRotation(pathA, getBestRotationIndex(pathA, pathB));
}
var CONTROL_SHARE = 3;
var LENGTH_EPSILON = 1e-9;
var distributeIntervals = (lengths, extra) => {
  const shares = lengths.map(() => 0);
  if (extra <= 0) return shares;
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (total <= 0) return shares;
  const remainders = [];
  let used = 0;
  for (let i = 0; i < lengths.length; i += 1) {
    const exact = lengths[i] / total * extra;
    const whole = Math.floor(exact);
    shares[i] = whole;
    used += whole;
    remainders.push({
      index: i,
      remainder: exact - whole
    });
  }
  remainders.sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  let left = extra - used;
  for (let i = 0; left > 0 && remainders.length; i = (i + 1) % remainders.length) {
    shares[remainders[i].index] += 1;
    left -= 1;
  }
  return shares;
};
var buildKnots = (totalLength, intervals, boundaries) => {
  const breakpoints = [0];
  for (const boundary of boundaries) if (boundary > breakpoints[breakpoints.length - 1] + LENGTH_EPSILON) breakpoints.push(boundary);
  breakpoints.push(totalLength);
  const spanCount = breakpoints.length - 1;
  const knots = [];
  if (spanCount > intervals) {
    for (let i = 0; i <= intervals; i += 1) knots.push(totalLength * i / intervals);
    return knots;
  }
  const lengths = breakpoints.slice(1).map((value, index) => value - breakpoints[index]);
  const shares = distributeIntervals(lengths, intervals - spanCount);
  for (let i = 0; i < spanCount; i += 1) {
    const from = breakpoints[i];
    const to = breakpoints[i + 1];
    const count = shares[i] + 1;
    for (let j = 0; j < count; j += 1) knots.push(from + (to - from) * j / count);
  }
  knots.push(totalLength);
  return knots;
};
var findSegmentIndex = (measures, distance2) => {
  let low = 0;
  let high = measures.length - 1;
  while (low < high) {
    const mid = low + high + 1 >> 1;
    if (measures[mid].lengthAtSegment < distance2) low = mid;
    else high = mid - 1;
  }
  return low;
};
var findNextDirection = (measures, index) => {
  for (let i = index + 1; i < measures.length; i += 1) {
    const measure = measures[i];
    if (measure.length <= 0) continue;
    const tangent = getSegmentFrame(measure.geometry, measure.startX, measure.startY, measure.endX, measure.endY, 0, measure.length).tangent;
    if (tangent.x || tangent.y) return tangent;
  }
  return null;
};
var END_EPSILON = 1e-9;
var getFrameAt = (table, distance2) => {
  const { measures, totalLength } = table;
  const index = findSegmentIndex(measures, distance2);
  const measure = measures[index];
  const rawOffset = distance2 - measure.lengthAtSegment;
  const offset = totalLength - distance2 <= totalLength * END_EPSILON ? measure.length : Math.min(Math.max(rawOffset, 0), measure.length);
  const frame = getSegmentFrame(measure.geometry, measure.startX, measure.startY, measure.endX, measure.endY, offset, measure.length);
  let outgoing = frame.tangent;
  if (offset >= measure.length) {
    const next = findNextDirection(measures, index);
    if (next) outgoing = next;
  }
  return {
    point: frame.point,
    incoming: frame.tangent,
    outgoing
  };
};
var getFallbackCurveControls = (fromLength, toLength, from, to) => {
  const fallback = Math.max(0, toLength - fromLength) / CONTROL_SHARE;
  const hasFromDirection = from.outgoing.x !== 0 || from.outgoing.y !== 0;
  const hasToDirection = to.incoming.x !== 0 || to.incoming.y !== 0;
  return {
    start: hasFromDirection ? fallback : 0,
    end: hasToDirection ? fallback : 0
  };
};
var getSegmentBoundaries = (measures, totalLength) => {
  const boundaries = [];
  for (const measure of measures) {
    if (measure.geometry[0] === "M" || measure.length <= 0) continue;
    const end = measure.lengthAtSegment + measure.length;
    if (end > LENGTH_EPSILON && end < totalLength - LENGTH_EPSILON) boundaries.push(end);
  }
  return boundaries;
};
var findCurveSegmentIndex = (measures, distance2) => {
  let low = 0;
  let high = measures.length - 1;
  let result = 0;
  while (low <= high) {
    const mid = low + high >> 1;
    if (measures[mid].lengthAtSegment <= distance2) {
      result = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return result;
};
var getExactCurveSegment = (measures, fromLength, toLength) => {
  const measure = measures[findCurveSegmentIndex(measures, fromLength)];
  const segmentStart = measure.lengthAtSegment;
  if (toLength > segmentStart + measure.length + LENGTH_EPSILON) return null;
  const geometry = measure.geometry;
  const coordinates = [
    measure.startX,
    measure.startY,
    geometry[1],
    geometry[2],
    geometry[3],
    geometry[4],
    measure.endX,
    measure.endY
  ];
  const fromOffset = fromLength - segmentStart;
  const toOffset = toLength - segmentStart;
  const t0 = fromOffset <= LENGTH_EPSILON ? 0 : getTAtBezierLength(coordinates, Math.min(fromOffset, measure.length));
  const t1 = toOffset >= measure.length - LENGTH_EPSILON ? 1 : getTAtBezierLength(coordinates, Math.max(0, toOffset));
  let span;
  if (t0 <= 0) {
    const [first] = splitCubicSegment(...coordinates, t1);
    span = first;
  } else {
    const [, tail] = splitCubicSegment(...coordinates, t0);
    const ratio = Math.max(0, Math.min(1, (t1 - t0) / (1 - t0)));
    const [first] = splitCubicSegment(...tail, ratio);
    span = first;
  }
  return [
    "C",
    span[2],
    span[3],
    span[4],
    span[5],
    span[6],
    span[7]
  ];
};
var resampleFromTable = (table, count, mode) => {
  const { measures, totalLength } = table;
  if (!measures.length) return [];
  const intervals = Math.max(1, Math.floor(count)) - 1;
  if (totalLength <= 0) return [[
    "M",
    measures[0].endX,
    measures[0].endY
  ]];
  if (intervals <= 0) return [[
    "M",
    table.startX,
    table.startY
  ]];
  const boundaries = getSegmentBoundaries(measures, totalLength);
  const knots = buildKnots(totalLength, intervals, boundaries);
  const frames = knots.map((knot) => getFrameAt(table, knot));
  const curveMeasures = mode === "curve" ? measures.filter((measure) => measure.geometry[0] === "C" && measure.length > LENGTH_EPSILON) : [];
  const start = frames[0].point;
  const result = [[
    "M",
    start.x,
    start.y
  ]];
  for (let i = 1; i < knots.length; i += 1) {
    const from = frames[i - 1];
    const to = frames[i];
    if (mode === "curve") {
      const exact = getExactCurveSegment(curveMeasures, knots[i - 1], knots[i]);
      if (exact) {
        result.push(exact);
        continue;
      }
      const controls = getFallbackCurveControls(knots[i - 1], knots[i], from, to);
      const c1x = from.point.x + from.outgoing.x * controls.start;
      const c1y = from.point.y + from.outgoing.y * controls.start;
      const c2x = to.point.x - to.incoming.x * controls.end;
      const c2y = to.point.y - to.incoming.y * controls.end;
      result.push([
        "C",
        c1x,
        c1y,
        c2x,
        c2y,
        to.point.x,
        to.point.y
      ]);
    } else result.push([
      "L",
      to.point.x,
      to.point.y
    ]);
  }
  return mode === "curve" ? result : result;
};
var resampleNormalizedPath = (path, count, mode) => {
  const source = mode === "curve" ? pathToCurve(path) : path;
  return resampleFromTable(buildPathLengthTable(source), count, mode);
};
var resamplePath = (pathInput, count, mode = "line") => {
  const path = normalizePath(pathInput);
  const result = [];
  for (const subPath of splitSubPaths(path)) result.push(...resampleNormalizedPath(subPath, count, mode));
  return result;
};
var equalizeSegmentsDefaults = {
  mode: "auto",
  strategy: "segment",
  align: true,
  sampleSize: 10,
  roundValues: 4,
  reverse: true,
  target: void 0
};
var getPathEnds = (path) => {
  const first = path[0];
  const start = {
    x: first[1],
    y: first[2]
  };
  let subStart = start;
  let end = start;
  for (const segment of path) {
    const command = segment[0];
    if (command === "M") {
      subStart = {
        x: segment[1],
        y: segment[2]
      };
      end = subStart;
    } else if (command === "Z") end = subStart;
    else end = {
      x: segment[segment.length - 2],
      y: segment[segment.length - 1]
    };
  }
  return {
    start,
    end
  };
};
var getDistance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var getArcLengthCount = (table1, table2, target) => {
  if (typeof target === "number") return Math.max(2, Math.floor(target));
  return Math.max(table1.measures.length, table2.measures.length, 2);
};
var equalizeSegments = (path1, path2, initialCfg = {}) => {
  const { align, close, mode, reverse, roundValues, strategy, target: initialTarget } = {
    ...equalizeSegmentsDefaults,
    ...initialCfg
  };
  const normalized1 = normalizePath(path1);
  const normalized2 = normalizePath(path2);
  const shouldClose = close ?? (isClosedPath(normalized1) || isClosedPath(normalized2));
  let p1 = fixPath(normalized1);
  let p2 = fixPath(normalized2);
  const bothPoly = (isPolygonArray(p1) || isPolylineArray(p1)) && (isPolygonArray(p2) || isPolylineArray(p2));
  const area1 = polygonArea(samplePolygon(p1));
  const area2 = polygonArea(samplePolygon(p2));
  if (reverse !== false && Math.sign(area1) !== Math.sign(area2)) {
    if (reverse === "auto") {
      const ends1 = getPathEnds(p1);
      const ends2 = getPathEnds(p2);
      if (getDistance(ends1.end, ends2.start) < getDistance(ends1.start, ends2.end)) p1 = reversePath(p1);
      else p2 = reversePath(p2);
    } else p2 = reversePath(p2);
  }
  if (strategy === "arcLength") {
    const resampleMode = mode === "curve" ? "curve" : mode === "line" ? "line" : bothPoly ? "line" : "curve";
    const source1 = resampleMode === "curve" ? pathToCurve(p1) : p1;
    const source2 = resampleMode === "curve" ? pathToCurve(p2) : p2;
    const table1 = buildPathLengthTable(source1);
    const table2 = buildPathLengthTable(source2);
    const count = getArcLengthCount(table1, table2, initialTarget);
    let equalP12 = resampleFromTable(table1, count, resampleMode);
    let equalP22 = resampleFromTable(table2, count, resampleMode);
    if (align !== false) equalP22 = getRotatedPath(equalP22, equalP12);
    if (typeof roundValues === "number" && roundValues !== 4) {
      equalP12 = roundPath(equalP12, roundValues);
      equalP22 = roundPath(equalP22, roundValues);
    }
    if (shouldClose) {
      equalP12.push(["Z"]);
      equalP22.push(["Z"]);
    }
    return [equalP12, equalP22];
  }
  let bothPolyline = bothPoly;
  if (bothPolyline && mode !== "curve") {
    p1 = pathToPolyline(p1);
    p2 = pathToPolyline(p2);
  } else {
    bothPolyline = false;
    p1 = pathToCurve(p1);
    p2 = pathToCurve(p2);
  }
  const segCount1 = p1.length;
  const segCount2 = p2.length;
  const minTarget = Math.max(segCount1, segCount2);
  let target = minTarget;
  if (typeof initialTarget !== "number") {
    const avgLen = (getTotalLength(p1) + getTotalLength(p2)) / 2;
    const avgSegLen = avgLen / Math.max(segCount1, segCount2);
    const idealSegCount = Math.max(minTarget, Math.round(avgLen / Math.max(avgSegLen, 1)));
    target = Math.min(idealSegCount, Math.max(segCount1, segCount2) * 3);
  } else if (initialTarget >= minTarget) target = initialTarget;
  else console.warn('equalizeSegments "target" option: ' + initialTarget + ", expected >= " + minTarget);
  let equalP1 = p1;
  let equalP2 = p2;
  if (bothPolyline) {
    equalP1 = splitLinePathToCount(p1, target);
    equalP2 = splitLinePathToCount(p2, target);
  } else {
    equalP1 = splitCurvePathToCount(p1, target);
    equalP2 = splitCurvePathToCount(p2, target);
  }
  if (align !== false) equalP2 = getRotatedPath(equalP2, equalP1);
  if (typeof roundValues === "number" && roundValues !== 4) {
    equalP1 = roundPath(equalP1, roundValues);
    equalP2 = roundPath(equalP2, roundValues);
  }
  if (shouldClose) {
    equalP1.push(["Z"]);
    equalP2.push(["Z"]);
  }
  return [equalP1, equalP2];
};
var isPointInsideBBox = (bbox, [x, y]) => {
  const [minX, minY, maxX, maxY] = bbox;
  return x >= minX && x <= maxX && y >= minY && y <= maxY;
};
var boundingBoxIntersect = (a, b) => {
  const [ax1, ay1, ax2, ay2] = a;
  const [bx1, by1, bx2, by2] = b;
  return isPointInsideBBox(b, [ax1, ay1]) || isPointInsideBBox(b, [ax2, ay1]) || isPointInsideBBox(b, [ax1, ay2]) || isPointInsideBBox(b, [ax2, ay2]) || isPointInsideBBox(a, [bx1, by1]) || isPointInsideBBox(a, [bx2, by1]) || isPointInsideBBox(a, [bx1, by2]) || isPointInsideBBox(a, [bx2, by2]) || (ax1 < bx2 && ax1 > bx1 || bx1 < ax2 && bx1 > ax1) && (ay1 < by2 && ay1 > by1 || by1 < ay2 && by1 > ay1);
};
var createPlaceholder = ([atx, aty]) => {
  const r = 1e-3;
  return [
    [
      "M",
      atx,
      aty
    ],
    [
      "L",
      atx + r,
      aty
    ],
    [
      "L",
      atx + r,
      aty + r
    ],
    [
      "L",
      atx,
      aty + r
    ],
    [
      "L",
      atx,
      aty
    ],
    ["Z"]
  ];
};
function getBestMatch(target, candidates) {
  const targetBBox = target.bbox;
  const potentialCandidates = [];
  for (let i = 0; i < candidates.length; i++) {
    const { bbox, size } = candidates[i];
    const dx = targetBBox.cx - bbox.cx;
    const dy = targetBBox.cy - bbox.cy;
    const centeredDistance = Math.sqrt(dx * dx + dy * dy);
    const sizeDifference = Math.abs(target.size - size) / Math.max(target.size, size, 1e-6);
    const hasOverlap = isPointInsideBBox([
      targetBBox.x,
      targetBBox.y,
      targetBBox.x2,
      targetBBox.y2
    ], [bbox.cx, bbox.cy]) || isPointInsideBBox([
      bbox.x,
      bbox.y,
      bbox.x2,
      bbox.y2
    ], [targetBBox.cx, targetBBox.cy]);
    const boxIntersect = boundingBoxIntersect([
      targetBBox.x,
      targetBBox.y,
      targetBBox.x2,
      targetBBox.y2
    ], [
      bbox.x,
      bbox.y,
      bbox.x2,
      bbox.y2
    ]);
    potentialCandidates.push({
      index: i,
      hasOverlap,
      boxIntersect,
      sizeDifference,
      centeredDistance
    });
  }
  const overlaping = potentialCandidates.filter((c) => c.hasOverlap && c.boxIntersect);
  if (overlaping.length > 0) {
    let best = overlaping[0];
    for (let i = 1; i < overlaping.length; i++) if (overlaping[i].centeredDistance < best.centeredDistance) best = overlaping[i];
    return candidates.splice(best.index, 1)[0];
  }
  return null;
}
function matchPathFeatures(fromPaths, toPaths) {
  const from = [...fromPaths].sort((a, b) => b.size - a.size);
  const to = [...toPaths].sort((a, b) => b.size - a.size);
  const pairs = [];
  const unmatchedFrom = [];
  while (from.length > 0) {
    const fromPath = from.shift();
    const bestTo = getBestMatch(fromPath, to);
    if (bestTo) pairs.push([fromPath, bestTo]);
    else unmatchedFrom.push(fromPath);
  }
  return {
    pairs,
    unmatchedFrom,
    unmatchedTo: to
  };
}
var classifyPaths = (paths) => {
  const features = paths.map((path) => {
    const signedArea = polygonArea(samplePolygon(path));
    const bbox = getPathBBox(path);
    return {
      isPoly: isPolygonArray(path) || isPolylineArray(path),
      size: bbox.width * bbox.height,
      path,
      signedArea,
      area: Math.abs(signedArea),
      bbox
    };
  });
  const outers = [];
  const inners = [];
  for (const feature of features) if (features.some((other) => other !== feature && other.area > feature.area && isPointInsideBBox([
    other.bbox.x,
    other.bbox.y,
    other.bbox.x2,
    other.bbox.y2
  ], [feature.bbox.cx, feature.bbox.cy]))) inners.push(feature);
  else outers.push(feature);
  return {
    outers,
    inners
  };
};
var equalizePathsDefaults = {
  mode: "auto",
  strategy: "segment",
  align: true,
  roundValues: 4,
  sampleSize: 10
};
var getPrimaryOuter = (outers) => {
  let primary;
  for (const outer of outers) if (!primary || outer.size > primary.size) primary = outer;
  return primary;
};
var getOuterDirection = (outers) => {
  const primary = getPrimaryOuter(outers);
  if (!primary) return 0;
  return Math.sign(getPathArea(primary.path));
};
var equalizePaths = (pathInput1, pathInput2, initialCfg = {}) => {
  const cfg = {
    ...equalizePathsDefaults,
    ...initialCfg
  };
  const p1 = normalizePath(pathInput1);
  const p2 = normalizePath(pathInput2);
  const multi1 = isMultiPath(p1);
  const multi2 = isMultiPath(p2);
  if (!multi1 && !multi2) return equalizeSegments(p1, p2, cfg);
  let path1 = p1;
  let path2 = p2;
  let multiPath1 = splitPath(path1);
  let multiPath2 = splitPath(path2);
  let classified1 = classifyPaths(multiPath1);
  let classified2 = classifyPaths(multiPath2);
  if (cfg.reverse === void 0) {
    const globalArea1 = polygonArea(samplePolygon(p1));
    const globalArea2 = polygonArea(samplePolygon(p2));
    if (Math.sign(globalArea1) < 0) path1 = reversePath(path1);
    if (Math.sign(globalArea2) < 0) path2 = reversePath(path2);
  } else if (cfg.reverse === true || cfg.reverse === "auto") {
    const direction1 = getOuterDirection(classified1.outers);
    const direction2 = getOuterDirection(classified2.outers);
    if (direction1 && direction2 && direction1 !== direction2) {
      let reverseFirst = false;
      if (cfg.reverse === "auto") {
        const outer1 = getPrimaryOuter(classified1.outers);
        const outer2 = getPrimaryOuter(classified2.outers);
        const ends1 = getPathEnds(outer1.path);
        const ends2 = getPathEnds(outer2.path);
        reverseFirst = getDistance(ends1.end, ends2.start) < getDistance(ends1.start, ends2.end);
      }
      if (reverseFirst) path1 = reversePath(path1);
      else path2 = reversePath(path2);
    }
  }
  if (path1 !== p1 || path2 !== p2) {
    multiPath1 = splitPath(path1);
    multiPath2 = splitPath(path2);
    classified1 = classifyPaths(multiPath1);
    classified2 = classifyPaths(multiPath2);
  }
  const outerMatches = matchPathFeatures(classified1.outers, classified2.outers);
  const innerMatches = matchPathFeatures(classified1.inners, classified2.inners);
  const contourPairs = [...outerMatches.pairs, ...innerMatches.pairs].map(([from, to]) => [from.path, to.path]);
  for (const feature of [...outerMatches.unmatchedFrom, ...innerMatches.unmatchedFrom]) {
    const centroid = [feature.bbox.cx, feature.bbox.cy];
    contourPairs.push([feature.path, createPlaceholder(centroid)]);
  }
  for (const feature of [...outerMatches.unmatchedTo, ...innerMatches.unmatchedTo]) {
    const centroid = [feature.bbox.cx, feature.bbox.cy];
    contourPairs.push([createPlaceholder(centroid), feature.path]);
  }
  const equalizedPairs = [];
  for (const [from, to] of contourPairs) {
    const [eqFrom, eqTo] = equalizeSegments(from, to, {
      ...cfg,
      reverse: false
    });
    equalizedPairs.push([eqFrom, eqTo]);
  }
  return [equalizedPairs.map((p) => p[0]).flat(), equalizedPairs.map((p) => p[1]).flat()];
};
var equalizeDefaults = {
  points: "auto",
  strategy: "segment",
  align: true,
  reverse: "auto",
  mode: "auto",
  roundValues: 4
};
var equalize = (pathInput1, pathInput2, initialCfg = {}) => {
  const { align, close, mode, points, reverse, roundValues, strategy } = {
    ...equalizeDefaults,
    ...initialCfg
  };
  if (typeof points === "number" && (!Number.isFinite(points) || points < 2)) throw new TypeError(`${error}: points must be a number greater than 1`);
  const p1 = normalizePath(pathInput1);
  const p2 = normalizePath(pathInput2);
  if (isMultiPath(p1) || isMultiPath(p2)) return equalizePaths(p1, p2, {
    align,
    close,
    mode,
    reverse,
    roundValues,
    strategy,
    target: typeof points === "number" ? points : void 0
  });
  return equalizeSegments(p1, p2, {
    align,
    close,
    mode,
    reverse,
    roundValues,
    strategy,
    target: typeof points === "number" ? points : void 0
  });
};
var intersect = (x1, y1, x2, y2, x3, y3, x4, y4) => {
  if (Math.max(x1, x2) < Math.min(x3, x4) || Math.min(x1, x2) > Math.max(x3, x4) || Math.max(y1, y2) < Math.min(y3, y4) || Math.min(y1, y2) > Math.max(y3, y4)) return;
  const nx = (x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4), ny = (x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4), denominator = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (!denominator) return;
  const px = nx / denominator, py = ny / denominator, px2 = roundTo(px, 2), py2 = roundTo(py, 2);
  if (px2 < roundTo(Math.min(x1, x2), 2) || px2 > roundTo(Math.max(x1, x2), 2) || px2 < roundTo(Math.min(x3, x4), 2) || px2 > roundTo(Math.max(x3, x4), 2) || py2 < roundTo(Math.min(y1, y2), 2) || py2 > roundTo(Math.max(y1, y2), 2) || py2 < roundTo(Math.min(y3, y4), 2) || py2 > roundTo(Math.max(y3, y4), 2)) return;
  return {
    x: px,
    y: py
  };
};
var interHelper = (bez1, bez2, config) => {
  const bbox1 = getCubicBBox(...bez1);
  const bbox2 = getCubicBBox(...bez2);
  const { justCount, epsilon } = Object.assign({
    justCount: true,
    epsilon: DISTANCE_EPSILON
  }, config);
  if (!boundingBoxIntersect(bbox1, bbox2)) return justCount ? 0 : [];
  const l1 = getCubicLength(...bez1), l2 = getCubicLength(...bez2), n1 = Math.max(l1 / 5 >> 0, 1), n2 = Math.max(l2 / 5 >> 0, 1), points1 = [], points2 = [], xy = {};
  let res = justCount ? 0 : [];
  for (let i = 0; i < n1 + 1; i++) {
    const p = getPointAtCubicLength(...bez1, i / n1 * l1);
    points1.push({
      x: p.x,
      y: p.y,
      t: i / n1
    });
  }
  for (let i = 0; i < n2 + 1; i++) {
    const p = getPointAtCubicLength(...bez2, i / n2 * l2);
    points2.push({
      x: p.x,
      y: p.y,
      t: i / n2
    });
  }
  for (let i = 0; i < n1; i++) for (let j = 0; j < n2; j++) {
    const maxLimit = 1 + epsilon, di = points1[i], di1 = points1[i + 1], dj = points2[j], dj1 = points2[j + 1], ci = Math.abs(di1.x - di.x) < 1e-3 ? "y" : "x", cj = Math.abs(dj1.x - dj.x) < 1e-3 ? "y" : "x", is = intersect(di.x, di.y, di1.x, di1.y, dj.x, dj.y, dj1.x, dj1.y);
    if (is) {
      if (xy[is.x.toFixed(4)] == is.y.toFixed(4)) continue;
      xy[is.x.toFixed(4)] = is.y.toFixed(4);
      const t1 = di.t + Math.abs((is[ci] - di[ci]) / (di1[ci] - di[ci])) * (di1.t - di.t), t2 = dj.t + Math.abs((is[cj] - dj[cj]) / (dj1[cj] - dj[cj])) * (dj1.t - dj.t);
      if (t1 >= 0 && t1 <= maxLimit && t2 >= 0 && t2 <= maxLimit) {
        if (justCount) res++;
        else res.push({
          x: is.x,
          y: is.y,
          t1: Math.min(t1, 1),
          t2: Math.min(t2, 1)
        });
      }
    }
  }
  return res;
};
var normalizeAngle = (angle) => {
  const turn = Math.PI * 2;
  return (angle % turn + turn) % turn;
};
var isAngleOnArc = (angle, startAngle, sweep) => {
  if (Math.abs(sweep) < 1e-12) return false;
  const turn = Math.PI * 2;
  const span = Math.abs(sweep) % turn;
  const offset = sweep > 0 ? (normalizeAngle(angle) - normalizeAngle(startAngle) + turn) % turn : (normalizeAngle(startAngle) - normalizeAngle(angle) + turn) % turn;
  return offset <= span + 1e-9;
};
var arcParam = (angle, startAngle, sweep) => {
  const turn = Math.PI * 2;
  const span = Math.abs(sweep) % turn;
  if (span < 1e-12) return 0;
  const offset = sweep > 0 ? (normalizeAngle(angle) - normalizeAngle(startAngle) + turn) % turn : (normalizeAngle(startAngle) - normalizeAngle(angle) + turn) % turn;
  return Math.min(1, Math.max(0, offset / span));
};
var arcLineIntersection = (arc, arcStart, line, lineStart) => {
  const [, RX, RY, angle, LAF, SF, arcX2, arcY2] = arc;
  const [x1, y1] = arcStart;
  const [lx1, ly1] = lineStart;
  const [lx2, ly2] = [line[1], line[2]];
  if (RX === 0 || RY === 0) {
    return [];
  }
  const { center, rx, ry, startAngle, endAngle } = getArcProps(
    x1, y1, RX, RY, angle, LAF, SF, arcX2, arcY2
  );
  const sweep = endAngle - startAngle;
  const alpha = ((angle % 360) + 360) % 360 * (Math.PI / 180);
  const { cos, sin, sqrt } = Math;
  const cosA = cos(alpha);
  const sinA = sin(alpha);
  const cx = center.x;
  const cy = center.y;
  const dx = lx2 - lx1;
  const dy = ly2 - ly1;
  const lineLen2 = dx * dx + dy * dy;
  if (lineLen2 < 1e-12) {
    return [];
  }
  const px = cosA * (lx1 - cx) + sinA * (ly1 - cy);
  const py = -sinA * (lx1 - cx) + cosA * (ly1 - cy);
  const qx = cosA * dx + sinA * dy;
  const qy = -sinA * dx + cosA * dy;
  const a = qx * qx / (rx * rx) + qy * qy / (ry * ry);
  const b = 2 * (px * qx / (rx * rx) + py * qy / (ry * ry));
  const c = px * px / (rx * rx) + py * py / (ry * ry) - 1;
  const discriminant = b * b - 4 * a * c;
  if (discriminant < -1e-9 || a < 1e-12) {
    return [];
  }
  const roots = [];
  if (discriminant <= 1e-9) {
    roots.push(-b / (2 * a));
  } else {
    const d = sqrt(discriminant);
    roots.push((-b - d) / (2 * a), (-b + d) / (2 * a));
  }
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const t of roots) {
    if (t < -1e-9 || t > 1 + 1e-9) {
      continue;
    }
    const x = lx1 + dx * t;
    const y = ly1 + dy * t;
    const ex = cosA * (x - cx) + sinA * (y - cy);
    const ey = -sinA * (x - cx) + cosA * (y - cy);
    const theta = Math.atan2(ey / ry, ex / rx);
    if (!isAngleOnArc(theta, startAngle, sweep)) {
      continue;
    }
    const key = x.toFixed(4) + "," + y.toFixed(4);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push({
      x,
      y,
      t1: arcParam(theta, startAngle, sweep),
      t2: Math.min(1, Math.max(0, t))
    });
  }
  return result;
};
var lineLineIntersection = (line1, start1, line2, start2) => {
  const [x1, y1] = start1;
  const [x2, y2] = [line1[1], line1[2]];
  const [x3, y3] = start2;
  const [x4, y4] = [line2[1], line2[2]];
  const r1x = x2 - x1;
  const r1y = y2 - y1;
  const r2x = x4 - x3;
  const r2y = y4 - y3;
  const denominator = r1x * r2y - r1y * r2x;
  if (Math.abs(denominator) < 1e-12) {
    return [];
  }
  const t1 = ((x3 - x1) * r2y - (y3 - y1) * r2x) / denominator;
  const t2 = ((x3 - x1) * r1y - (y3 - y1) * r1x) / denominator;
  if (t1 < -1e-9 || t1 > 1 + 1e-9 || t2 < -1e-9 || t2 > 1 + 1e-9) {
    return [];
  }
  return [{
    x: x1 + r1x * t1,
    y: y1 + r1y * t1,
    t1: Math.min(1, Math.max(0, t1)),
    t2: Math.min(1, Math.max(0, t2))
  }];
};
var flattenArcLineSegments = (path) => {
  const subPaths = [];
  let current = null;
  let moveto = [0, 0];
  let point = [0, 0];
  for (const segment of path) {
    if (segment[0] === "M") {
      moveto = [segment[1], segment[2]];
      point = [segment[1], segment[2]];
      current = [];
      subPaths.push(current);
      continue;
    }
    if (!current) {
      continue;
    }
    const start = [point[0], point[1]];
    if (segment[0] === "A") {
      if (segment[1] === 0 || segment[2] === 0) {
        current.push({ type: "L", segment: ["L", segment[6], segment[7]], start });
      } else {
        current.push({ type: "A", segment, start });
      }
      point = [segment[6], segment[7]];
    } else if (segment[0] === "L") {
      current.push({ type: "L", segment, start });
      point = [segment[1], segment[2]];
    } else if (segment[0] === "Z") {
      current.push({ type: "L", segment: ["L", moveto[0], moveto[1]], start });
      point = [moveto[0], moveto[1]];
    }
  }
  return subPaths;
};
var pathsArcIntersection = (pathInput1, pathInput2) => {
  const path1 = normalizePath(pathInput1);
  const path2 = normalizePath(pathInput2);
  const holdsArcOrLine = (path) => path.some((segment) => segment[0] === "A" || segment[0] === "L" || segment[0] === "Z");
  if (!holdsArcOrLine(path1) || !holdsArcOrLine(path2)) {
    return [];
  }
  const points = [];
  const seen = /* @__PURE__ */ new Set();
  const collect = (point2) => {
    const key = point2.x.toFixed(4) + "," + point2.y.toFixed(4);
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    points.push(point2);
  };
  const intersect = (flat1, flat2) => {
    if (flat1.type === "A" && flat2.type === "L") {
      return arcLineIntersection(flat1.segment, flat1.start, flat2.segment, flat2.start);
    }
    if (flat1.type === "L" && flat2.type === "A") {
      return arcLineIntersection(flat2.segment, flat2.start, flat1.segment, flat1.start).map((point2) => ({ ...point2, t1: point2.t2, t2: point2.t1 }));
    }
    if (flat1.type === "L" && flat2.type === "L") {
      return lineLineIntersection(flat1.segment, flat1.start, flat2.segment, flat2.start);
    }
    return [];
  };
  for (const sub1 of flattenArcLineSegments(path1)) {
    for (const seg1 of sub1) {
      for (const sub2 of flattenArcLineSegments(path2)) {
        for (const seg2 of sub2) {
          intersect(seg1, seg2).forEach(collect);
        }
      }
    }
  }
  return points;
};
var isArcLinePath = (pathInput) => {
  const path = normalizePath(pathInput);
  return path.every((segment) => "MLAZ".includes(segment[0]));
};
var pathsIntersection = (pathInput1, pathInput2, justCount = true) => {
  if (isArcLinePath(pathInput1) && isArcLinePath(pathInput2)) {
    const arcPoints = pathsArcIntersection(pathInput1, pathInput2);
    return justCount ? arcPoints.length : arcPoints;
  }
  const path1 = pathToCurve(pathInput1);
  const path2 = pathToCurve(pathInput2);
  let x1 = 0, y1 = 0, x2 = 0, y2 = 0, x1m = 0, y1m = 0, x2m = 0, y2m = 0, bez1 = [
    x1,
    y1,
    x1,
    y1,
    x1m,
    y1m,
    x1m,
    y1m
  ], bez2 = [
    x2,
    y2,
    x2,
    y2,
    x2m,
    y2m,
    x2m,
    y2m
  ], countResult = 0;
  const pointsResult = [];
  const pathLen1 = path1.length;
  const pathLen2 = path2.length;
  for (let i = 0; i < pathLen1; i++) {
    const seg1 = path1[i];
    if (seg1[0] == "M") {
      x1 = seg1[1];
      y1 = seg1[2];
      x1m = x1;
      y1m = y1;
    } else {
      if (seg1[0] == "C") {
        bez1 = [
          x1,
          y1,
          seg1[1],
          seg1[2],
          seg1[3],
          seg1[4],
          seg1[5],
          seg1[6]
        ];
        x1 = bez1[6];
        y1 = bez1[7];
      } else {
        bez1 = [
          x1,
          y1,
          x1,
          y1,
          x1m,
          y1m,
          x1m,
          y1m
        ];
        x1 = x1m;
        y1 = y1m;
      }
      for (let j = 0; j < pathLen2; j++) {
        const seg2 = path2[j];
        if (seg2[0] == "M") {
          x2 = seg2[1];
          y2 = seg2[2];
          x2m = x2;
          y2m = y2;
        } else if (seg2[0] == "C") {
          bez2 = [
            x2,
            y2,
            seg2[1],
            seg2[2],
            seg2[3],
            seg2[4],
            seg2[5],
            seg2[6]
          ];
          x2 = bez2[6];
          y2 = bez2[7];
        }
        const intr = interHelper(bez1, bez2, { justCount });
        if (justCount) countResult += intr;
        else pointsResult.push(...intr);
      }
    }
  }
  return justCount ? countResult : pointsResult;
};
var getFirstSubPath = (segments) => {
  let end = segments.length;
  for (let i = 1; i < segments.length; i++) if (segments[i][0].toUpperCase() === "M") {
    end = i;
    break;
  }
  return segments.slice(0, end);
};
var SVGPathCommander = class {
  /**
  * @constructor
  * @param pathValue the path string
  * @param config instance options
  */
  constructor(pathValue, config) {
    const instanceOptions = config || {};
    const undefPath = typeof pathValue === "undefined";
    if (undefPath || !pathValue.length) throw TypeError(`${error}: "pathValue" is ${undefPath ? "undefined" : "empty"}`);
    this.segments = parsePathString(pathValue);
    const { round: roundOption, origin: originOption } = instanceOptions;
    let round;
    if (Number.isInteger(roundOption) || roundOption === "off") round = roundOption;
    else round = defaultOptions.round;
    let origin = defaultOptions.origin;
    if (Array.isArray(originOption) && originOption.length >= 2) {
      const [originX, originY, originZ] = originOption.map(Number);
      origin = [
        !Number.isNaN(originX) ? originX : 0,
        !Number.isNaN(originY) ? originY : 0,
        !Number.isNaN(originZ) ? originZ : 0
      ];
    }
    this.round = round;
    this.origin = origin;
    return this;
  }
  /**
  * Returns the path bounding box, equivalent to native `path.getBBox()`.
  *
  * @public
  * @returns the pathBBox
  */
  get bbox() {
    return getPathBBox(this.segments);
  }
  /**
  * Returns the total path length, equivalent to native `path.getTotalLength()`.
  *
  * @public
  * @returns the path total length
  */
  get length() {
    return getTotalLength(this.segments);
  }
  /**
  * Returns the path bounding box, equivalent to native `path.getBBox()`.
  *
  * @public
  * @returns the pathBBox
  */
  getBBox() {
    return this.bbox;
  }
  /**
  * Returns the total path length, equivalent to native `path.getTotalLength()`.
  *
  * @public
  * @returns the path total length
  */
  getTotalLength() {
    return this.length;
  }
  /**
  * Returns an `{x,y}` point in the path stroke at a given length,
  * equivalent to the native `path.getPointAtLength()`.
  *
  * @public
  * @param length the length
  * @returns the requested point
  */
  getPointAtLength(length) {
    return getPointAtLength(this.segments, length);
  }
  /**
  * Returns the properties of the path at a given length: the segment, the
  * point at that length, the unit tangent vector, the unit normal vector
  * and the angle of the tangent in degrees.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0').getPropertiesAtLength(50)
  * // => { segment: ['L', 100, 0], index: 1, length: 100, lengthAtSegment: 0,
  * //      point: { x: 50, y: 0 }, tangent: { x: 1, y: 0 },
  * //      normal: { x: 0, y: 1 }, angle: 0 }
  * ```
  *
  * @public
  * @param length the length
  * @returns the requested properties
  */
  getPropertiesAtLength(length) {
    return getPropertiesAtLength(this.segments, length);
  }
  /**
  * Checks if a given point is inside the path.
  *
  * The path is flattened into polygons and the point is tested against them
  * with the fill rule of the path: the `nonzero` rule counts the windings
  * of the polygons around the point, the `evenodd` rule counts the
  * crossings of the polygons with a ray from the point. A point on the
  * boundary of the shape is inside of it.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0L100 100L0 100Z').isPointInPath({ x: 50, y: 50 })
  * // => true
  * ```
  *
  * @public
  * @param point the given `{x,y}` point
  * @param options the options of the test
  * @returns the query result
  */
  isPointInPath(point, options) {
    return isPointInPath(this.segments, point, options);
  }
  /**
  * Checks if a given point is in the stroke of the path.
  *
  * Without a width the point has to be on the path itself, within the
  * distance epsilon of it. With a width the stroke is the band around the
  * path: the point is in the stroke when it is at most half the width away
  * from the path.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0').isPointInStroke({ x: 50, y: 5 }, { width: 10 })
  * // => true
  * ```
  *
  * @public
  * @param point the given `{x,y}` point
  * @param options the options of the test
  * @returns the query result
  */
  isPointInStroke(point, options) {
    return isPointInStroke(this.segments, point, options);
  }
  /**
  * Convert path to absolute values.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M10 10l80 80').toAbsolute().toString()
  * // => 'M10 10L90 90'
  * ```
  *
  * @returns this for chaining
  * @public
  */
  toAbsolute() {
    const { segments } = this;
    this.segments = pathToAbsolute(segments);
    return this;
  }
  /**
  * Convert path to relative values.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M10 10L90 90').toRelative().toString()
  * // => 'M10 10l80 80'
  * ```
  *
  * @returns this for chaining
  * @public
  */
  toRelative() {
    const { segments } = this;
    this.segments = pathToRelative(segments);
    return this;
  }
  /**
  * Convert path to cubic-bezier values. In addition, un-necessary `Z`
  * segment is removed if previous segment extends to the `M` segment.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M10 50q15 -25 30 0').toCurve().toString()
  * // => 'M10 50C20 33.3333 30 33.3333 40 50'
  * ```
  *
  * @returns this for chaining
  * @public
  */
  toCurve() {
    const { segments } = this;
    this.segments = pathToCurve(segments);
    return this;
  }
  /**
  * Reverse the order of the segments and their values.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0L100 100L0 100Z').reverse().toString()
  * // => 'M0 100L100 100L100 0L0 0Z'
  * ```
  *
  * @param onlySubpath - option to reverse all sub-paths except first
  * @returns this for chaining
  * @public
  */
  reverse(onlySubpath) {
    const { segments } = this;
    const split = splitPath(segments);
    const subPath = split.length > 1 ? split : false;
    let path = [];
    if (subPath) path = [onlySubpath ? getFirstSubPath(segments) : reversePath(subPath[0]), ...subPath.slice(1).map((x) => reversePath(x))].flat(1);
    else path = onlySubpath ? segments : reversePath(segments);
    this.segments = path.slice(0);
    return this;
  }
  /**
  * Reverse the sub-path at a given index of the path.
  *
  * The other sub-paths are left untouched.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0ZM0 100L100 100').reverseSubPath(1).toString()
  * // => 'M0 0L100 0ZM100 100L0 100'
  * ```
  *
  * @param index - the zero-based index of the sub-path to reverse
  * @returns this for chaining
  * @public
  */
  reverseSubPath(index) {
    const { segments } = this;
    this.segments = reverseSubPath(segments, index);
    return this;
  }
  /**
  * Join another path to the path of the instance.
  *
  * The result holds two sub-paths and absolute values.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0').join('M0 100L100 100').toString()
  * // => 'M0 0L100 0M0 100L100 100'
  * ```
  *
  * @param path - the path string or `PathArray` to join
  * @returns this for chaining
  * @public
  */
  join(path) {
    const { segments } = this;
    this.segments = joinPath(segments, path);
    return this;
  }
  /**
  * Normalize path in 2 steps:
  * * convert `pathArray`(s) to absolute values
  * * convert shorthand notation to standard notation
  *
  * @example
  * ```ts
  * new SVGPathCommander('M10 90s20 -80 40 -80s20 80 40 80').normalize().toString()
  * // => 'M10 90C10 90 30 10 50 10C70 10 70 90 90 90'
  * ```
  *
  * @returns this for chaining
  * @public
  */
  normalize() {
    const { segments } = this;
    this.segments = normalizePath(segments);
    return this;
  }
  /**
  * Optimize `pathArray` values:
  * * convert segments to absolute and/or relative values
  * * select segments with shortest resulted string
  * * round values to the specified `decimals` option value
  *
  * @example
  * ```ts
  * new SVGPathCommander('M10 10L10 10L90 90').optimize().toString()
  * // => 'M10 10v0l80 80'
  * ```
  *
  * @returns this for chaining
  * @public
  */
  optimize() {
    const { segments } = this;
    const round = this.round === "off" ? 2 : this.round;
    this.segments = optimizePath(segments, round);
    return this;
  }
  /**
  * Simplify a path within a geometric tolerance.
  *
  * Straight-line runs are reduced with Douglas-Peucker. Curve runs are
  * fitted with cubic Béziers, while arcs and original curves are preserved
  * whenever fitting would not reduce the segment count.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L10 0L20 0L30 0').simplify(1).toString()
  * // => 'M0 0L30 0'
  * ```
  *
  * @param options - the tolerance of the simplification, or the options
  * @returns this for chaining
  * @public
  */
  simplify(options) {
    const { segments } = this;
    this.segments = simplifyPath(segments, options);
    return this;
  }
  /**
  * Offset the path along its normals.
  *
  * The path is sampled along its length, every sample is shifted along the
  * normal of the path and the result is a path of straight lines. The
  * corners of the path are joined and the ends of an open path are capped.
  *
  * The `side` option is literal: the left side is the left normal of the
  * direction of travel, the same normal `getPropertiesAtLength()` returns.
  * The `both` side is the outline of the stroke, the band between the two
  * sides of the path.
  *
  * The offset is not cleaned up: an offset distance larger than the local
  * radius of curvature of the path produces a self-crossing curve.
  *
  * @example
  * ```ts
  * new SVGPathCommander('M0 0L100 0').offset(10).toString()
  * // => 'M0 10L100 10'
  * ```
  *
  * @param distance - the offset distance
  * @param options - the options of the offset
  * @returns this for chaining
  * @public
  */
  offset(distance2, options) {
    const { segments } = this;
    this.segments = offsetPath(segments, distance2, options);
    return this;
  }
  /**
  * Transform path using values from an `Object` defined as `transformObject`.
  *
  * @see TransformObject for a quick reference
  *
  * @param source a `transformObject` as described above
  * @returns this for chaining
  * @public
  */
  transform(source) {
    if (!source || typeof source !== "object" || typeof source === "object" && ![
      "translate",
      "rotate",
      "skew",
      "scale"
    ].some((x) => x in source)) return this;
    const { segments, origin: [cx, cy, cz] } = this;
    const transform = {};
    for (const [k, v] of Object.entries(source)) if (k === "skew" && Array.isArray(v)) transform[k] = v.map(Number);
    else if ((k === "rotate" || k === "translate" || k === "origin" || k === "scale") && Array.isArray(v)) transform[k] = v.map(Number);
    else if (k !== "origin" && !Number.isNaN(Number(v))) transform[k] = Number(v);
    const { origin } = transform;
    if (Array.isArray(origin) && origin.length >= 2) {
      const [originX, originY, originZ] = origin.map(Number);
      transform.origin = [
        !Number.isNaN(originX) ? originX : cx,
        !Number.isNaN(originY) ? originY : cy,
        originZ !== void 0 && !Number.isNaN(originZ) ? originZ : cz
      ];
    } else transform.origin = [
      cx,
      cy,
      cz
    ];
    this.segments = transformPath(segments, transform);
    return this;
  }
  /**
  * Rotate path 180deg vertically.
  *
  * @example
  * ```ts
  * const path = new SVGPathCommander('M0 0L100 0L100 100L0 100Z')
  * path.flipX().toString()
  * ```
  *
  * @returns this for chaining
  * @public
  */
  flipX() {
    const { cx, cy } = this.bbox;
    this.transform({
      rotate: [
        0,
        180,
        0
      ],
      origin: [
        cx,
        cy,
        0
      ]
    });
    return this;
  }
  /**
  * Rotate path 180deg horizontally.
  *
  * @example
  * ```ts
  * const path = new SVGPathCommander('M0 0L100 0L100 100L0 100Z')
  * path.flipY().toString()
  * ```
  *
  * @returns this for chaining
  * @public
  */
  flipY() {
    const { cx, cy } = this.bbox;
    this.transform({
      rotate: [
        180,
        0,
        0
      ],
      origin: [
        cx,
        cy,
        0
      ]
    });
    return this;
  }
  /**
  * Export the current path to be used
  * for the `d` (description) attribute.
  *
  * @public
  * @returns the path string
  */
  toString() {
    return pathToString(this.segments, this.round);
  }
  /**
  * Remove the instance.
  *
  * @public
  * @returns void
  */
  dispose() {
    Object.keys(this).forEach((key) => delete this[key]);
  }
  /** The default instance options. */
  static options = defaultOptions;
  /**
  * The DOMMatrix shim used for transformations.
  */
  static CSSMatrix = CSSMatrix;
  /** The tools for elliptical arc computation. */
  static arcTools = arcTools;
  /** The tools for Bezier curve computation. */
  static bezierTools = bezierTools;
  /** The tools for cubic Bezier computation. */
  static cubicTools = cubicTools;
  /** The tools for line segment computation. */
  static lineTools = lineTools;
  /** The tools for polygon computation. */
  static polygonTools = polygonTools;
  /** The tools for quadratic Bezier computation. */
  static quadTools = quadTools;
  /** Parses a path string value or object and returns an array */
  static pathToAbsolute = pathToAbsolute;
  /** Parses a path string value or object and returns an array */
  static pathToRelative = pathToRelative;
  /** Parses a path string or PathArray and returns a new one */
  static pathToCurve = pathToCurve;
  /** Returns a valid `d` attribute string value created */
  static pathToString = pathToString;
  /** Returns the square root of the distance */
  static distanceSquareRoot = distanceSquareRoot;
  /** Returns the coordinates of a specified distance */
  static midPoint = midPoint;
  /** Returns an {x,y} vector rotated by a given */
  static rotateVector = rotateVector;
  /** Rounds a number to the specified number of decimal places. */
  static roundTo = roundTo;
  /** Parses a path string value and returns an array */
  static parsePathString = parsePathString;
  /** Breaks the parsing of a pathString once a segment is finalized. */
  static finalizeSegment = finalizeSegment;
  /** Error message prefix used when a path string cannot be parsed. */
  static invalidPathValue = invalidPathValue;
  /** Checks if the character is an A (arc-to) path command. */
  static isArcCommand = isArcCommand;
  /** Checks if a character is a digit. */
  static isDigit = isDigit;
  /** Checks if the character is or belongs to a number. */
  static isDigitStart = isDigitStart;
  /** Checks if the character is a MoveTo command. */
  static isMoveCommand = isMoveCommand;
  /** Checks if the character is a path command. */
  static isPathCommand = isPathCommand;
  /** Checks if the character is a space. */
  static isSpace = isSpace;
  /** The number of parameters for each path command. */
  static paramsCount = paramsCounts;
  /** Default parser parameters object used to track position state */
  static paramsParser = paramsParser;
  /** The `PathParser` is used by the `parsePathString` static method */
  static PathParser = PathParser;
  /** Validates an A (arc-to) specific path command value. */
  static scanFlag = scanFlag;
  /** Validates every character of the path string, */
  static scanParam = scanParam;
  /** Scans every character in the path string to determine */
  static scanSegment = scanSegment;
  /** Points the parser to the next character in the */
  static skipSpaces = skipSpaces;
  /** Small threshold value used for floating-point distance comparisons in path calculations. */
  static distanceEpsilon = DISTANCE_EPSILON;
  /** Checks a `PathArray` for an unnecessary `Z` segment */
  static fixPath = fixPath;
  /** Returns the point in path closest to a given point. */
  static getClosestPoint = getClosestPoint;
  /** Check if a path is drawn clockwise and returns true if so, */
  static getDrawDirection = getDrawDirection;
  /** Returns the area of a single cubic-bezier segment. */
  static getPathArea = getPathArea;
  /** Calculates the bounding box of a path. */
  static getPathBBox = getPathBBox;
  /** Returns [x,y] coordinates of a point at a given length along a path. */
  static getPointAtLength = getPointAtLength;
  /** Returns the segment, its index and length as well as */
  static getPropertiesAtLength = getPropertiesAtLength;
  /** Returns the point and segment in path closest to a given point as well as */
  static getPropertiesAtPoint = getPropertiesAtPoint;
  /** Returns the segment at a given length. */
  static getSegmentAtLength = getSegmentAtLength;
  /** Returns the path segment which contains a given point. */
  static getSegmentOfPoint = getSegmentOfPoint;
  /** Returns the total length of a path, equivalent to `shape.getTotalLength()`. */
  static getTotalLength = getTotalLength;
  /** Iterates an array to check if it's a `pathArray` */
  static isAbsoluteArray = isAbsoluteArray;
  /** Iterates an array to check if it's a `pathArray` */
  static isCurveArray = isCurveArray;
  /** Checks if a path is a polygon (only M, L, H, V, Z commands). */
  static isPolygonArray = isPolygonArray;
  /** Iterates an array to check if it's a `pathArray` */
  static isNormalizedArray = isNormalizedArray;
  /** Iterates an array to check if it's an actual `pathArray`. */
  static isPathArray = isPathArray;
  /** Checks if a given point is in the stroke of a path. */
  static isPointInStroke = isPointInStroke;
  /** Checks if a given point is inside a path. */
  static isPointInPath = isPointInPath;
  /** Iterates an array to check if it's a `pathArray` */
  static isRelativeArray = isRelativeArray;
  /** Parses a path string value to determine its validity */
  static isValidPath = isValidPath;
  /** Samples points from a path to form a polygon approximation. */
  static samplePolygon = samplePolygon;
  /** Supported shapes and their specific parameters. */
  static shapeParams = shapeParams;
  /** Returns a new `<path>` element created from attributes of a `<line>`, `<polyline>`, */
  static shapeToPath = shapeToPath;
  /** Returns a new PathArray from line attributes. */
  static shapeToPathArray = shapeToPathArray;
  /** Returns an absolute segment of a `PathArray` object. */
  static absolutizeSegment = absolutizeSegment;
  /** Converts A (arc-to) segments to C (cubic-bezier-to). */
  static arcToCubic = arcToCubic;
  /** Returns a transformation matrix to apply to `<path>` elements. */
  static getSVGMatrix = getSVGMatrix;
  /** Iterates over a `PathArray`, executing a callback for each segment. */
  static iterate = iterate;
  /** Converts an L (line-to) segment to C (cubic-bezier). */
  static lineToCubic = lineToCubic;
  /** Parses a path string or PathArray, then iterates the result for: */
  static normalizePath = normalizePath;
  /** Normalizes a single segment of a `pathArray` object. */
  static normalizeSegment = normalizeSegment;
  /** Offsets a path along its normals. */
  static offsetPath = offsetPath;
  /** Optimizes a PathArray: */
  static optimizePath = optimizePath;
  /** Transforms a specified point using a matrix, returning a new */
  static projection2d = projection2d;
  /** Converts a Q (quadratic-bezier) segment to C (cubic-bezier). */
  static quadToCubic = quadToCubic;
  /** Returns a relative segment of a `PathArray` object. */
  static relativizeSegment = relativizeSegment;
  /** Reverses all segments of a `pathArray` */
  static reverseCurve = reverseCurve;
  /** Reverses all segments of a PathArray and returns a new PathArray */
  static reversePath = reversePath;
  /** Reverses the sub-path at a given index of a path. */
  static reverseSubPath = reverseSubPath;
  /** Joins two paths into a single path with two sub-paths. */
  static joinPath = joinPath;
  /** Rounds the values of a `pathArray` instance to */
  static roundPath = roundPath;
  /** Rounds the numeric values of a path segment to the specified precision. */
  static roundSegment = roundSegment;
  /** Converts any segment to C (cubic-bezier). */
  static segmentToCubic = segmentToCubic;
  /** Shorten a single segment of a `pathArray` object. */
  static shortenSegment = shortenSegment;
  /** Simplifies straight-line runs and curve runs while preserving sub-paths and closures. */
  static simplifyPath = simplifyPath;
  /** Split a path string or PathArray into an array of sub-paths. */
  static splitPath = splitPath;
  /** Equalizes two paths for morphing (single/multi subpath). */
  static equalizePaths = equalizePaths;
  /** Equalizes two paths for morphing (single subpath only). */
  static equalizeSegments = equalizeSegments;
  /** Equalizes two paths for morphing, the recommended entry point. */
  static equalize = equalize;
  /** Resamples a path to a given number of points, spread evenly by length. */
  static resamplePath = resamplePath;
  /** Split a cubic Bézier into two cubics at parameter t [0–1]. */
  static splitCubicSegment = splitCubicSegment;
  /** Apply a 2D / 3D transformation to a PathArray. */
  static transformPath = transformPath;
  /** Checks if a point is inside a bounding box. */
  static isPointInsideBBox = isPointInsideBBox;
  /** Finds intersection points between two paths. */
  static pathsIntersection = pathsIntersection;
  /** Checks if two bounding boxes intersect. */
  static boundingBoxIntersect = boundingBoxIntersect;
  /** Determines if an SVG path contains multiple subpaths. */
  static isMultiPath = isMultiPath;
  /** Check if a PathArray is closed, which means its last segment is a Z. */
  static isClosedPath = isClosedPath;
  /** Checks if a path is a polyline (only M, L, H, V commands). */
  static isPolylineArray = isPolylineArray;
  /** The library version. */
  static version = version2;
};
var src_default = SVGPathCommander;
export {
  SVGPathCommander,
  src_default as default
};
/*!
* SVGPathCommander ESM v2.4.0 ()
* Copyright 2026 © thednp
*/
