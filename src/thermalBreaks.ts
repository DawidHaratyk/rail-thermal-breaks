export type Rail = {
  x1: number;
  x2: number;
  y: number;
  type: 'rail';
};

export type OtherRailElement = {
  x: number;
  y: number;
  type: 'other';
};

export type Segment = Rail | OtherRailElement;

export type ThermalBreakCoordinate = {
  x: number;
  y: number;
};

export type ThermalBreakOptions = {
  /**
   * Maximum allowed continuous rail length in inches before a thermal break is
   * required. Breaks are placed at segment ends only, so a break is assigned to
   * the previous segment end when the next segment would exceed this value.
   */
  maxContinuousLength?: number;

  /**
   * Tolerance used when comparing coordinates that should touch exactly.
   * This avoids false gaps caused by floating-point precision noise.
   */
  tolerance?: number;
};

const DEFAULT_MAX_CONTINUOUS_LENGTH = 500;
const DEFAULT_TOLERANCE = 1e-6;

type RailGroup = Map<number, Rail[]>;

/**
 * Finds the coordinates where thermal breaks are required for rail segments.
 *
 * The input may contain both rail segments and other points. Only items with
 * `type: 'rail'` participate in the calculation. Rails are grouped by their
 * `y` coordinate, sorted by `x1`, and then split into continuous runs where
 * each segment starts where the previous one ended (`x1 === previous.x2`
 * within the configured tolerance).
 *
 * A thermal break is always returned at a real rail segment end (`x2`). If
 * adding the next continuous segment would make the accumulated run length
 * exceed `maxContinuousLength`, the break is placed at the previous segment's
 * `x2`, and measurement restarts from the next segment.
 */
export function findThermalBreaks(
  segments: readonly Segment[],
  options: ThermalBreakOptions = {},
): ThermalBreakCoordinate[] {
  if (segments.length === 0) {
    return [];
  }

  const maxLength = options.maxContinuousLength ?? DEFAULT_MAX_CONTINUOUS_LENGTH;
  const tolerance = options.tolerance ?? DEFAULT_TOLERANCE;

  if (maxLength <= 0) {
    throw new Error('maxContinuousLength must be greater than 0.');
  }

  if (tolerance < 0) {
    throw new Error('tolerance must be greater than or equal to 0.');
  }

  const railGroups = groupRailsByY(segments);
  const breaks: ThermalBreakCoordinate[] = [];

  for (const rails of railGroups.values()) {
    const sortedRails = sortRailsByStart(rails);
    breaks.push(...findBreaksForYGroup(sortedRails, maxLength, tolerance));
  }

  return sortBreaks(breaks);
}

function groupRailsByY(segments: readonly Segment[]): RailGroup {
  const groups: RailGroup = new Map();

  for (const segment of segments) {
    if (segment.type !== 'rail') {
      continue;
    }

    const rails = groups.get(segment.y) ?? [];
    rails.push(segment);
    groups.set(segment.y, rails);
  }

  return groups;
}

function sortRailsByStart(rails: readonly Rail[]): Rail[] {
  return [...rails].sort((a, b) => {
    if (a.x1 !== b.x1) {
      return a.x1 - b.x1;
    }

    return a.x2 - b.x2;
  });
}

function findBreaksForYGroup(
  rails: readonly Rail[],
  maxLength: number,
  tolerance: number,
): ThermalBreakCoordinate[] {
  if (rails.length < 2) {
    return [];
  }

  const breaks: ThermalBreakCoordinate[] = [];
  let runLength = getRailLength(rails[0]);
  let previousRail = rails[0];

  for (const rail of rails.slice(1)) {
    if (!isContinuous(previousRail, rail, tolerance)) {
      runLength = getRailLength(rail);
      previousRail = rail;
      continue;
    }

    const nextRunLength = runLength + getRailLength(rail);

    if (nextRunLength > maxLength + tolerance) {
      breaks.push({ x: previousRail.x2, y: previousRail.y });
      runLength = getRailLength(rail);
      previousRail = rail;
      continue;
    }

    runLength = nextRunLength;
    previousRail = rail;
  }

  return breaks;
}

function getRailLength(rail: Rail): number {
  return Math.abs(rail.x2 - rail.x1);
}

function isContinuous(previousRail: Rail, rail: Rail, tolerance: number): boolean {
  return Math.abs(rail.x1 - previousRail.x2) <= tolerance;
}

function sortBreaks(breaks: readonly ThermalBreakCoordinate[]): ThermalBreakCoordinate[] {
  return [...breaks].sort((a, b) => {
    if (a.y !== b.y) {
      return a.y - b.y;
    }

    return a.x - b.x;
  });
}
