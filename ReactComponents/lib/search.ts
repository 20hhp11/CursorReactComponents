/**
 * Utilities for search highlighting and query helpers.
 */
import React from 'react';

/**
 * Highlight matching characters in text for a given searchQuery.
 * Returns either the original text (string) or an array of React nodes.
 */
export function highlightMatches(
  text: string,
  searchQuery: string
): React.ReactNode {
  if (!searchQuery.trim() || searchQuery.length < 2) {
    return text;
  }

  const query = searchQuery.toLowerCase().trim();
  const textLower = text.toLowerCase();

  const highlights = new Array(text.length).fill(false);

  for (let i = 0; i <= textLower.length - query.length; i++) {
    let match = true;
    for (let j = 0; j < query.length; j++) {
      if (textLower[i + j] !== query[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      for (let j = 0; j < query.length; j++) {
        highlights[i + j] = true;
      }
    }
  }

  const result: React.ReactNode[] = [];
  let currentSegment = '';
  let isHighlighted = false;

  for (let i = 0; i < text.length; i++) {
    if (highlights[i] !== isHighlighted) {
      if (currentSegment) {
        if (isHighlighted) {
          result.push(
            React.createElement(
              'span',
              {
                key: `highlight-${result.length}`,
                style: { backgroundColor: '#B8E190' }
              },
              currentSegment
            )
          );
        } else {
          result.push(currentSegment);
        }
      }
      currentSegment = '';
      isHighlighted = highlights[i];
    }
    currentSegment += text[i];
  }

  if (currentSegment) {
    if (isHighlighted) {
      result.push(
        React.createElement(
          'span',
          {
            key: `highlight-${result.length}`,
            style: { backgroundColor: '#B8E190' }
          },
          currentSegment
        )
      );
    } else {
      result.push(currentSegment);
    }
  }

  return result.length === 1 ? result[0] : result;
}
