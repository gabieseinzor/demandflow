-- ============================================================================
-- DemandFlow - V1 : création des tables (PostgreSQL)
-- Source : dictionnaire de données v1.0 (07/11/2026) + MCD v0.1 (08/11/2026)
-- Règle Flyway : ce fichier ne se modifie plus une fois appliqué.
--                Une correction = un nouveau fichier V3__..., V4__...
-- Conventions : tables au pluriel (sauf request_history), colonnes en snake_case,
--               contraintes nommées uq_ / ck_ / fk_ et index idx_.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. departments : les services
-- ---------------------------------------------------------------------------
CREATE TABLE departments (
    id      BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name    VARCHAR(100) NOT NULL,
    active  BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT uq_departments_name UNIQUE (name)
);

-- ---------------------------------------------------------------------------
-- 2. users : les comptes (association « appartient à » : department_id facultatif)
-- ---------------------------------------------------------------------------
CREATE TABLE users (
    id                    BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name            VARCHAR(100) NOT NULL,
    last_name             VARCHAR(100) NOT NULL,
    email                 VARCHAR(255) NOT NULL,
    password_hash         VARCHAR(255) NOT NULL,          -- BCrypt, jamais le mot de passe en clair
    must_change_password  BOOLEAN      NOT NULL DEFAULT TRUE,
    role                  VARCHAR(20)  NOT NULL,
    department_id         BIGINT,                         -- facultatif pour VALIDATOR et ADMIN
    active                BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT ck_users_email_lowercase CHECK (email = lower(email)),
    CONSTRAINT ck_users_role CHECK (role IN ('EMPLOYEE', 'DEPARTMENT_HEAD', 'VALIDATOR', 'ADMIN')),
    CONSTRAINT ck_users_department_required
        CHECK (role NOT IN ('EMPLOYEE', 'DEPARTMENT_HEAD') OR department_id IS NOT NULL),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES departments (id)
);

CREATE INDEX idx_users_department_id ON users (department_id);

-- Un seul chef de service actif par service (index partiel).
CREATE UNIQUE INDEX uq_users_one_active_head_per_department
    ON users (department_id)
    WHERE role = 'DEPARTMENT_HEAD' AND active = TRUE;

-- ---------------------------------------------------------------------------
-- 3. requests : les demandes
--    requester_id   = association « dépose »
--    department_id  = association « concerne » (service copié à la création)
-- ---------------------------------------------------------------------------
CREATE TABLE requests (
    id                  BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reference           VARCHAR(20)  NOT NULL,            -- DM-AAAA-NNNN
    title               VARCHAR(200) NOT NULL,
    quantity            INTEGER      NOT NULL,
    justification       TEXT         NOT NULL,
    status              VARCHAR(20)  NOT NULL DEFAULT 'SUBMITTED',
    requester_id        BIGINT       NOT NULL,
    department_id       BIGINT       NOT NULL,
    processing_comment  TEXT,                              -- rempli à l'étape PROCESSED
    rejection_reason    TEXT,                              -- rempli au rejet
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    version             BIGINT       NOT NULL DEFAULT 0,   -- @Version (modifications simultanées)

    CONSTRAINT uq_requests_reference UNIQUE (reference),
    CONSTRAINT ck_requests_quantity CHECK (quantity > 0),
    CONSTRAINT ck_requests_status CHECK (status IN
        ('SUBMITTED', 'ENDORSED', 'VALIDATED', 'PROCESSED', 'DELIVERED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT fk_requests_requester  FOREIGN KEY (requester_id)  REFERENCES users (id),
    CONSTRAINT fk_requests_department FOREIGN KEY (department_id) REFERENCES departments (id)
);

CREATE INDEX idx_requests_requester_id  ON requests (requester_id);
CREATE INDEX idx_requests_department_id ON requests (department_id);
CREATE INDEX idx_requests_status        ON requests (status);

-- ---------------------------------------------------------------------------
-- 4. request_history : qui a fait quoi, quand (jamais modifiée ni supprimée)
--    request_id = association « trace », actor_id = association « effectue »
-- ---------------------------------------------------------------------------
CREATE TABLE request_history (
    id          BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id  BIGINT       NOT NULL,
    actor_id    BIGINT       NOT NULL,
    action      VARCHAR(20)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT ck_request_history_action CHECK (action IN
        ('CREATED', 'MODIFIED', 'ENDORSED', 'VALIDATED', 'PROCESSED', 'DELIVERED', 'REJECTED', 'CANCELLED')),
    CONSTRAINT fk_request_history_request FOREIGN KEY (request_id) REFERENCES requests (id),
    CONSTRAINT fk_request_history_actor   FOREIGN KEY (actor_id)   REFERENCES users (id)
);

CREATE INDEX idx_request_history_request_id ON request_history (request_id);
CREATE INDEX idx_request_history_actor_id   ON request_history (actor_id);

-- ---------------------------------------------------------------------------
-- 5. request_versions : version d'origine avant une modification par le chef
--    request_id = association « conserve », modified_by_id = association « modifie »
--    (à valider : entité ajoutée au MCD v0.1, absente du dictionnaire v1.0)
-- ---------------------------------------------------------------------------
CREATE TABLE request_versions (
    id               BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id       BIGINT       NOT NULL,
    version_number   INTEGER      NOT NULL,
    title            VARCHAR(200) NOT NULL,
    quantity         INTEGER      NOT NULL,
    justification    TEXT         NOT NULL,
    modified_by_id   BIGINT       NOT NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT uq_request_versions_request_number UNIQUE (request_id, version_number),
    CONSTRAINT ck_request_versions_quantity CHECK (quantity > 0),
    CONSTRAINT fk_request_versions_request     FOREIGN KEY (request_id)     REFERENCES requests (id),
    CONSTRAINT fk_request_versions_modified_by FOREIGN KEY (modified_by_id) REFERENCES users (id)
);

CREATE INDEX idx_request_versions_modified_by_id ON request_versions (modified_by_id);

-- ---------------------------------------------------------------------------
-- 6. notifications
--    recipient_id = association « reçoit », request_id = association « déclenche »
-- ---------------------------------------------------------------------------
CREATE TABLE notifications (
    id            BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipient_id  BIGINT       NOT NULL,
    request_id    BIGINT       NOT NULL,
    type          VARCHAR(30)  NOT NULL,
    is_read       BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),

    CONSTRAINT ck_notifications_type CHECK (type IN ('STATUS_CHANGED', 'REQUEST_MODIFIED')),
    CONSTRAINT fk_notifications_recipient FOREIGN KEY (recipient_id) REFERENCES users (id),
    CONSTRAINT fk_notifications_request   FOREIGN KEY (request_id)   REFERENCES requests (id)
);

CREATE INDEX idx_notifications_recipient_id ON notifications (recipient_id);
CREATE INDEX idx_notifications_request_id   ON notifications (request_id);
