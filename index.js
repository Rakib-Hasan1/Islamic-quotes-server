const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const app = express();
const port = process.env.PORT || 3000;
require('dotenv').config();

// middleware
app.use(cors());
app.use(express.json());




const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster1.xyujo4m.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    // database
    const db = client.db("islamic-quotes");
    const quotesCollection = db.collection("quotes");
    const usersCollection = db.collection("users");





    // post quote
    app.post("/add-quote", async (req, res) => {
      const quote = req.body;
      const result = await quotesCollection.insertOne(quote);
      res.send(result);
    });


    // get all quotes data
    app.get("/quotes", async (req, res) => {
      const cursor = quotesCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });


    // get user specific quotes
    app.get("/my-quotes", async (req, res) => {
      const email = req.query.email;
      const result = await quotesCollection.find({ publisher_email: email }).toArray();
      res.send(result);
    });

    // Update quote
    app.patch("/quote/:id", async (req, res) => {
      const id = req.params.id;
      const { quote, reference } = req.body;

      if (!quote) {
        return res.status(400).send({ message: "Quote is required" });
      }

      try {
        const result = await quotesCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { quote, reference } }
        );

        res.send(result);
      } catch (err) {
        console.error(err);
        res.status(500).send({ message: "Failed to update quote" });
      }
    });

    // Quote delete
    app.delete("/quote/:id", async (req, res) => {
      const id = req.params.id;
      const result = await quotesCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });


    // registerd user data stored in db
    app.post("/users", async (req, res) => {
      const email = req.body.email;
      const userExists = await usersCollection.findOne({ email });
      if (userExists) {
        return res.status(200).send({ message: "User Already Exists", inserted: false });
      }
      const user = req.body;
      const result = await usersCollection.insertOne(user);
      res.send(result)
    });



    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Islamic Quotes is Cooking!')
});

app.listen(port, () => {
  console.log(`Islamic Quotes is running on port ${port}`)
});
