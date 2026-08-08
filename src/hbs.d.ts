declare module 'hbs' {
  interface Hbs {
    registerHelper(name: string, fn: (...args: unknown[]) => string): void;
  }
  const hbs: Hbs;
  export default hbs;
}
