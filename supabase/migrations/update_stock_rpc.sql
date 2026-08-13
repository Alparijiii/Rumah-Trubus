-- Migration: Add atomic stock decrement function
CREATE OR REPLACE FUNCTION decrement_stock(p_plant_id UUID, p_quantity INT)
RETURNS VOID AS $$
DECLARE
  v_current_stock INT;
BEGIN
  -- Lock row for update to prevent concurrent updates
  SELECT stock INTO v_current_stock
  FROM plants
  WHERE id = p_plant_id AND is_active = true
  FOR UPDATE;

  IF v_current_stock IS NULL THEN
    RAISE EXCEPTION 'Tanaman tidak ditemukan atau tidak aktif';
  END IF;

  IF v_current_stock < p_quantity THEN
    RAISE EXCEPTION 'Stok tidak mencukupi';
  END IF;

  UPDATE plants
  SET stock = stock - p_quantity
  WHERE id = p_plant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
