import type { ComponentType } from 'react';
import { Maths } from './Maths';
import { Memory } from './Memory';
import { Numbers } from './Numbers';
import { Opposites } from './Opposites';
import { Phonics } from './Phonics';
import { Shapes } from './Shapes';

/**
 * Add a new module: create a component that takes { route } and register it here.
 * Route "#/<id>/a/b" renders the module with route = ["a", "b"].
 */
export type Module = {
  id: string;
  title: string;
  emoji: string;
  Component: ComponentType<{ route: string[] }>;
};

export const MODULES: Module[] = [
  { id: 'phonics', title: 'Phonics', emoji: '🔤', Component: Phonics },
  { id: 'numbers', title: 'Numbers', emoji: '🔢', Component: Numbers },
  { id: 'maths', title: 'Maths', emoji: '➕', Component: Maths },
  { id: 'shapes', title: 'Shapes & Colours', emoji: '🔺', Component: Shapes },
  { id: 'opposites', title: 'Opposites', emoji: '🔄', Component: Opposites },
  { id: 'memory', title: 'Memory', emoji: '🃏', Component: Memory },
];
