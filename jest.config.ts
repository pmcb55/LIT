/*
 * Copyright (c) 2027 Pat McBennett
 * SPDX-License-Identifier: MIT
 */

import type { Config } from 'jest';
import { getJestProjectsAsync } from '@nx/jest';

export default async (): Promise<Config> => ({
  coverageProvider: 'v8',
  projects: await getJestProjectsAsync(),
});
