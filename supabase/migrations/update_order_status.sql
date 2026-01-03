-- Migration: Update Order Status Flow
-- From: PENDING, SUCCESS, FAILED
-- To: PENDING, APPROVED, REJECTED, PROCESSED, FINISHED

-- 1. Drop existing check constraint (if exists)
-- Note: You may need to check the actual constraint name in your database
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

-- 2. Add new check constraint with updated statuses
ALTER TABLE orders 
ADD CONSTRAINT orders_status_check 
CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'PROCESSED', 'FINISHED'));

-- 3. Migrate existing data
-- SUCCESS -> FINISHED
-- FAILED -> REJECTED
-- PENDING remains PENDING
UPDATE orders 
SET status = CASE 
    WHEN status = 'SUCCESS' THEN 'FINISHED'
    WHEN status = 'FAILED' THEN 'REJECTED'
    ELSE status
END
WHERE status IN ('SUCCESS', 'FAILED');

-- 4. Verify the migration
SELECT status, COUNT(*) as count 
FROM orders 
GROUP BY status 
ORDER BY status;
