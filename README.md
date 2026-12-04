# CivicFix demo

The website connects to a Cloudflare Worker and D1 database for shared reports. Citizen accounts can be created from the site. Officer and worker actions require separately provisioned role accounts; their private demo credentials are stored outside this repository.

The reports and photographs included are fictional examples. This is an educational demonstration, not a municipal service. Browser-only reports created before the shared database was added remain on the original device and are not automatically uploaded.

The `cloudflare` directory contains the Worker and D1 schema. Deploy only after reviewing authentication, authorization, privacy, abuse prevention, account recovery, backups and service limits. GitHub Pages and the Cloudflare Worker are separate deployments.
