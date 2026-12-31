/**
 * Keep GALLERY_ITEMS empty until real photographs are supplied.
 *
 * @typedef {Object} GalleryItem
 * @property {string} id
 * @property {string} label
 * @property {string} caption
 * @property {'Hackathons' | 'Team' | 'Behind The Build' | 'Projects' | 'Moments'} category
 * @property {string} [date]
 * @property {string} imageUrl
 * @property {string} [imageAlt]
 */

export const GALLERY_CATEGORIES = ['All', 'Hackathons', 'Team', 'Behind The Build', 'Projects', 'Moments'];

/** @type {GalleryItem[]} */
export const GALLERY_ITEMS = [];
