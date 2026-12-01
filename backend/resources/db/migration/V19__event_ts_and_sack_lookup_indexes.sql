-- Scan History's date-range filter (and any future date-scoped reporting) queries
-- sack_event/pallet_event by event_ts alone -- neither had ANY index on it, and
-- stage_event's only event_ts index is behind `stage` (idx_stage_event_stage_ts),
-- which a plain event_ts range can't use per the leftmost-prefix rule. All three
-- were full table scans on tables that grow with every scan ever made.
alter table stage_event add key idx_stage_event_ts (event_ts);
alter table sack_event add key idx_sack_event_ts (event_ts);
alter table pallet_event add key idx_pallet_event_ts (event_ts);

-- sack has no index usable for a lookup by sack_code once the sack has left OPEN
-- status -- `uq_sack_code_open` is a conditional index that only contains rows
-- while status = 'OPEN' (see V3), so stripSack/forceSackHoldSuccess/the
-- strip-ttxb-storage listing all fall back to a full table scan of `sack` for a
-- CLOSED/STRIPPED/ON_PALLET sack. Much smaller table than parcel, but still worth
-- a real index rather than relying on the conditional one.
alter table sack add key idx_sack_code (sack_code);
alter table sack add key idx_sack_area_status (area, status);
