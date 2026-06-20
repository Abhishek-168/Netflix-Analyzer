import express from 'express';
import axios from 'axios';
import cors from 'cors';
import React, { useState } from 'react';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



let cache = {}; 


app.get('/api/search', async (req, res) => {
  const query = req.query.q;
  if (!query) return res.status(400).json({ error: "Query is required" });

  if (cache[query]) {
    console.log('Cache hit for:', query);
    return res.json(cache[query]);
  }

  try {
    const options = {
      method: 'GET',
      url: `https://netflix54.p.rapidapi.com/search/?query=${query}&offset=0&limit_titles=10&limit_suggestions=20&lang=en`,
      headers: {
        'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
        'X-RapidAPI-Host': process.env.RAPIDAPI_HOST,
      },
    };

    const response = await axios.request(options);
    cache[query] = response.data;
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'API request failed' });
  }
});


app.get('/api/title/:id', async (req, res) => {
  const id = req.params.id;
  if (!id) return res.status(400).json({ error: "ID is required" });

  if (cache[id]) {
    console.log('Cache hit for ID:', id);
    return res.json(cache[id]);
  }

  try {
    const options = {
      method: 'GET',
      url: 'https://netflix54.p.rapidapi.com/title/details/',
      params: { ids: id , lang: 'en'},
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
    };

    const response = await axios.request(options);
    cache[id] = response.data;
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'API request failed' });
  }
});


app.get('/api/season/episodes/:seasonId', async (req, res) => {
  const seasonId = req.params.seasonId;
  if (!seasonId) return res.status(400).json({ error: "Season ID is required" });

  if (cache[seasonId]) {
    console.log('Cache hit for Season ID:', seasonId);
    return res.json(cache[seasonId]);
  }

  try {
    const options = {
      method: 'GET',
      url: `https://${RAPIDAPI_HOST}/season/episodes/`,
      params: { ids: seasonId, offset: 0, limit: 25, lang: 'en' },
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
    };

    const response = await axios.request(options);
    cache[seasonId] = response.data;
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message || 'API request failed' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
