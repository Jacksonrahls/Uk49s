// The base (default) frontend app. Its name is the default namespace for
// app-specific API routes, data folders and uploads, and it's the target for
// the legacy-data migration.
export const BASE_APP = "app1";

// Every frontend the server serves. Add a name here to stand up another app.
export const APPS = [BASE_APP, "app2"];
