/**
 * SanjeewaAdvertising - Admin Transport Data Loader
 *
 * Centralizes all REST API interactions with `/advertising/transport/*` endpoints.
 */

"use strict";

import { TransportDataService } from "./TransportDataService.js";

export class TransportDataLoader extends TransportDataService {}

export default TransportDataLoader;
