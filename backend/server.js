import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { Pool } from "pg";

const app = express();
const port = 5000;

app.use(cors());
app.use(bodyParser.json());

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "posdb",
  password: "Admin@1234",
  port: 5432,
});


app.post("/api/products", async (req, res) => {
  const {
    product_name,
    product_category,
    product_price,
    product_tax = 0,
    product_qty,
    product_image = null,
    product_description = null,
    product_discount = 0,
    vendor_reference = null,
  } = req.body;


  const product_code = "P-" + Date.now();

  try {
    const result = await pool.query(
      `INSERT INTO products 
      (product_code, product_name, product_category, product_price, product_tax, product_qty, product_image, product_description, product_discount, vendor_reference) 
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        product_code,
        product_name,
        product_category,
        product_price,
        product_tax,
        product_qty,
        product_image,
        product_description,
        product_discount,
        vendor_reference,
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});



app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY product_id DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});


app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      product_name,
      product_category,
      product_price,
      product_tax,
      product_qty,
      product_image,   
      product_description,
      product_discount,
      vendor_reference,
    } = req.body;

    const result = await pool.query(
      `UPDATE products 
       SET product_name=$1,
           product_category=$2,
           product_price=$3,
           product_tax=$4,
           product_qty=$5,
           product_image=$6,         
           product_description=$7,
           product_discount=$8,
           vendor_reference=$9
       WHERE product_id=$10
       RETURNING *`,
      [
        product_name,
        product_category,
        product_price,
        product_tax,
        product_qty,
        product_image,       
        product_description,
        product_discount,
        vendor_reference,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});


app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM products WHERE product_id=$1", [id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
