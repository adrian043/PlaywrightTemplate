/** Typed shape of the data a page creates. One model per entity; keep builders next to it. */
export interface ExampleModel {
  name: string;
  description?: string;
}

export function exampleModel(name: string, description?: string): ExampleModel {
  return { name, description };
}
