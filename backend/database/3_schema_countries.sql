USE awp_assessment;

CREATE TABLE countries (
    -- Seeded countries use the REST Countries UUID, new countries get a random one
    c_id CHAR(36) NOT NULL PRIMARY KEY DEFAULT (UUID()),
    -- Identity
    c_name VARCHAR(100) NOT NULL,
    c_official_name VARCHAR(200),
    c_iso2 CHAR(2) NOT NULL UNIQUE,
    c_iso3 CHAR(3) NOT NULL UNIQUE,
    -- Descriptions
    c_description_short TEXT,
    c_description TEXT,
    c_flag_description TEXT,
    -- Visual
    c_flag_emoji VARCHAR(10),
    c_flag_url_svg VARCHAR(500),
    -- Geography
    c_region VARCHAR(50),
    c_subregion VARCHAR(100),
    c_continents JSON,
    c_capitals JSON,
    c_latitude DECIMAL(10, 7),
    c_longitude DECIMAL(10, 7),
    c_area_km2 DECIMAL(15, 2),
    c_landlocked BOOLEAN,
    -- Demographics and culture
    c_population BIGINT UNSIGNED,
    c_languages JSON,                 -- e.g. ["Arabic", "French"]
    c_demonyms JSON,                  -- English only, e.g. {"f": "Algerian", "m": "Algerian"}
    c_currencies JSON,
    c_timezones JSON,
    -- Government and economy
    c_government_type VARCHAR(150),
    c_memberships JSON,
    -- Practical information
    c_units JSON,
    -- External links
    c_official_website VARCHAR(500),
    c_wikipedia_url VARCHAR(500),
    c_google_maps_url VARCHAR(500),
    c_open_street_maps_url VARCHAR(500),
    -- Synchronization
    c_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    c_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);