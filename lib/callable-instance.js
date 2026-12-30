/**
 * @template {Array<unknown>} Parameters
 * @template Result
 * @typedef {(...parameters: Parameters) => Result} CallableInstance
 */

export const CallableInstance =
  /**
   * @type {new <Parameters extends Array<unknown>, Result>(property: string | symbol) => (...parameters: Parameters) => Result}
   */
  (
    /** @type {unknown} */
    (
      /**
       * Create a callable instance.
       *
       * @this {Function}
       * @param {string | symbol} property
       *   Name of the method to call.
       * @returns {(...parameters: Array<unknown>) => unknown}
       *   Callable instance.
       */
      function (property) {
        const self = this
        const constr = self.constructor
        const proto = /** @type {Record<string | symbol, Function>} */ (
          // Prototypes do exist.
          // type-coverage:ignore-next-line
          constr.prototype
        )
        const value = proto[property]
        /**
         * Call the method.
         *
         * @type {(...parameters: Array<unknown>) => unknown}
         */
        const apply = function (...parameters) {
          return value.apply(apply, parameters)
        }

        Object.setPrototypeOf(apply, proto)

        // Not needed for us in `unified`: we only call this on the `copy`
        // function,
        // and we don't need to add its fields (`length`, `name`)
        // over.
        // See also: GH-246.
        // const names = Object.getOwnPropertyNames(value)
        //
        // for (const p of names) {
        //   const descriptor = Object.getOwnPropertyDescriptor(value, p)
        //   if (descriptor) Object.defineProperty(apply, p, descriptor)
        // }

        return apply
      }
    )
  )
