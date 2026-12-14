/** Primitive budget and layout; must match field.wgsl. */
export const MAX_PRIMS = 32
/** Four vec4f per primitive. */
export const PRIM_FLOATS = 16

// Smooth-min radius (CSS px). Resting cards keep crisp gaps; moving cards bridge
// neighbours within ~20 px; a dragged card fuses with every card it passes.
export const K_REST = 6
export const K_MOVING = 28
export const K_DRAG = 30
/** Half-size (CSS px) below which a card's reach scales down with it. */
export const REACH_SIZE = 120

// Jelly: velocity-aligned stretch on an under-damped spring.
export const STRETCH_MAX = 0.3
export const JELLY_OMEGA = 2 * Math.PI * 3
export const JELLY_DAMPING = 0.3
export const STRAIN_LIMIT = 0.42
export const SIZE_KICK = 0.35
/** The body trails the card slightly so stretch reads as drag. */
export const LAG_SECONDS = 0.012
export const LAG_LIMIT = 18

// Entry: a circle opens out of each card's centre, staggered in reading order.
export const ENTER_TOTAL = 1.1
export const ENTER_STAGGER = 0.06
export const ENTER_SWELL = 0.5
export const GROW_OMEGA = 2 * Math.PI * 1.1
export const GROW_DAMPING = 0.62

// A card counts as held once dragged this far (CSS px) from its slot.
export const HOLD_START = 4
/** A held card keeps most of its shape: its text is still on it. */
export const DRAG_MELT = 0.25

// Flying cards melt into rounder, slightly smaller pebbles.
export const MELT_SHRINK = 0.08
export const MELT_OMEGA = 2 * Math.PI * 5
export const MELT_DAMPING = 0.55

/** Under reduced motion the surface still breathes, five times slower. */
export const CALM_FLOW = 0.2

// Hover: the card jiggles once when the pointer arrives and swells a little.
/** Strain velocity kicked in along the pointer's direction on arrival. */
export const HOVER_KICK = 1.4
/** Extra half-size (CSS px) while hovered. */
export const HOVER_SWELL = 3
