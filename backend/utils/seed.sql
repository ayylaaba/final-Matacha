-- -- Insert 500 users if they don't exist
-- INSERT INTO users (
--     username,
--     firstname,
--     lastname,
--     email,
--     password,
--     age,
--     is_active,
--     icon,
--     isprofilecomplete,
--     is_hidden,
--     created_at,
--     last_seen
-- )
-- SELECT 
--     'user_' || generate_series,
--     'First_' || generate_series,
--     'Last_' || generate_series,
--     'user_' || generate_series || '@example.com',
--     '$2b$10$9K9qJr7UfGJqHk5L5VqLkO5xL5qL5qL5qL5qL5qL5qL5qL5qL5q', -- Replace with your actual hash
--     20 + (generate_series % 40),
--     true,
--     'https://randomuser.me/api/portraits/men/' || (generate_series % 100) || '.jpg',
--     true,
--     false,
--     NOW(),
--     NOW()
-- FROM generate_series(1, 500)
-- WHERE NOT EXISTS (SELECT 1 FROM users LIMIT 1)
-- ON CONFLICT (email) DO NOTHING;

-- Insert 500 users

INSERT INTO users (
    username,
    firstname,
    lastname,
    email,
    password,
    age,
    is_active,
    icon,
    isprofilecomplete,
    is_hidden,
    created_at,
    last_seen
)
SELECT 
    'user_' || generate_series,
    'First_' || generate_series,
    'Last_' || generate_series,
    'user_' || generate_series || '@example.com',
    '$2b$10$9K9qJr7UfGJqHk5L5VqLkO5xL5qL5qL5qL5qL5qL5qL5qL5qL5q',
    20 + (generate_series % 40),
    true,
    'https://randomuser.me/api/portraits/men/' || (generate_series % 100) || '.jpg',
    true,
    false,
    NOW(),
    NOW()
FROM generate_series(1, 500)
ON CONFLICT (email) DO NOTHING;