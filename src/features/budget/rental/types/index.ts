export type PricingData = {
  // Studio pricing
  shift_8?: number;
  shift_12?: number;
  ot_hr?: number;
  lockout?: number;
  movie_pkg?: number;

  // Dubbing
  dubbing_movie_pkg?: number;

  // CGI / Post
  cgi_sec_2d?: number;
  cgi_sec_3d?: number;
  cgi_asset?: number;
  comp_shot_simple?: number;

  // DI / Reel
  di_reel?: number;

  // Generic / fallback
  outputs?: any;

  // Allow future unknown keys (VERY IMPORTANT for flexibility)
  [key: string]: any;
};
