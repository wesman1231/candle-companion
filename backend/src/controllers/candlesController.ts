import type { Request, Response } from 'express';
import { db } from '../db/dbInstance.ts';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { Candle, Fragrance, CandleFragrance } from '../db/dbTypes';
import valkey from "../services/valkey.ts";

export const searchCandles = async (req: Request, res: Response) => {
  try {
    const name = req.query.name ? String(req.query.name) : undefined;
    const brand = req.query.brand ? String(req.query.brand) : undefined;
    const rawNotes = req.query.notes;
    const rawFragrances = req.query.fragrances;
    const sort = req.query.sort ? String(req.query.sort) : undefined;
    const allowedSorts = new Set(['candleName', 'candleBrand', 'fragranceName', 'fragranceNote'])

    const notes = Array.isArray(rawNotes)
      ? rawNotes
      : rawNotes
        ? [rawNotes]
        : [];

    const fragrances = Array.isArray(rawFragrances)
      ? rawFragrances
      : rawFragrances
        ? [rawFragrances]
        : [];

    if (sort && !allowedSorts.has(sort)) {
      return res.status(400).json({ message: `Invalid sort option: ${sort}` });
    }

    function filterQuery() {
      let query = db.selectFrom('candles as c')
        .innerJoin('candles_fragrances as cf', 'c.candle_id', 'cf.candle_id')
        .innerJoin('fragrances as f', 'cf.fragrance_id', 'f.fragrance_id')
        .select([
          'c.candle_id as candleId',
          'c.candle_name as candleName',
          'c.candle_thumbnail as candleThumbnail',
          'c.candle_brand as candleBrand',
          'c.candle_url as candleUrl',
        ]);

      if (name) {
        query = query.where('c.candle_name', '=', name);
      }

      if (brand) {
        query = query.where('c.candle_brand', '=', brand);
      }

      if (notes.length > 0) {
        query = query.where('f.fragrance_note', 'in', notes as string[]);
        query = query.groupBy(['c.candle_id', 'c.candle_name', 'c.candle_thumbnail', 'c.candle_brand']);
        query = query.having((eb) => eb(eb.fn.count('f.fragrance_note').distinct(), '=', notes.length));
      }

      if (fragrances.length > 0) {
        query = query.where('f.fragrance_name', 'in', fragrances as string[]);
        query = query.groupBy(['c.candle_id', 'c.candle_name', 'c.candle_thumbnail', 'c.candle_brand']);
        query = query.having((eb) => eb(eb.fn.count('f.fragrance_name').distinct(), '=', fragrances.length));
      }

      if (sort && allowedSorts.has(sort)) {
        if (sort === 'candleName') {
          query = query.orderBy('c.candle_name')
        }

        else if (sort === 'candleBrand') {
          query = query.orderBy('c.candle_brand')
        }

        else if (sort === 'fragranceName') {
          query = query.orderBy('f.fragrance_name')
        }

        else if (sort === 'fragranceNote') {
          query = query.orderBy('f.fragrance_note')
        }
      }

      return query;
    }

    const results = await filterQuery().execute();

    if (results.length === 0) {
      return res.status(200).json({ results: results, message: 'No candles found matching the search criteria.' });
    }

    return res.status(200).json({ results: results });

  } catch (error) {
    return res.status(500).json({ message: 'An unexpected error occurred.' });
  }
};


export const getCandleById = async (req: Request, res: Response) => {
  try {
    const candleId = req.params.id ? String(req.params.id) : undefined;

    const candle = await db
      .selectFrom('candles as c')
      .select((eb) => [
        'c.candle_id as candleId',
        'c.candle_name as candleName',
        'c.candle_thumbnail as candleThumbnail',
        'c.candle_brand as candleBrand',
        jsonArrayFrom(
          eb
            .selectFrom('candles_fragrances as cf')
            .innerJoin(
              'fragrances as f',
              'cf.fragrance_id',
              'f.fragrance_id'
            )
            .select([
              'f.fragrance_name as fragranceName',
              'f.fragrance_id as fragranceId',
            ])
            .whereRef('cf.candle_id', '=', 'c.candle_id')
        ).as('fragrances'),
      ])
      .where('c.candle_id', '=', candleId!)
      .executeTakeFirst();

    if (!candleId) {
      return res.status(400).json({ message: '400: Candle ID is required.' });
    }

    if (!candle) {
      return res.status(404).json({ message: '404: Candle not found.' });
    }

    return res.status(200).json({ results: candle });
  } catch (error) {
    return res.status(500).json({ message: 'An unexpected error occurred.' });
  }
};


export const getCandleFilters = async (req: Request, res: Response) => {
  try {
    const readCache = async () => {
      const cachedFilters = await valkey.get('candleFilters');
      if (cachedFilters) {
        if (process.env.NODE_ENV === 'development') {
          console.log('Candle filters read from cache:', cachedFilters);
        }
        return JSON.parse(cachedFilters);
      }
      return null;
    };

    const cachedFilters = await readCache();

    if (cachedFilters) {
      return res.status(200).json({
        candleNames: cachedFilters.candleNames,
        candleBrands: cachedFilters.candleBrands,
        fragrances: cachedFilters.fragrances,
        fragranceNotes: cachedFilters.fragranceNotes,
      });
    }

    else {
      const filters = await db
        .selectFrom('candles as c')
        .select((eb) => [
          jsonArrayFrom(
            eb
              .selectFrom('candles as c')
              .select(['c.candle_name as candleName'])
              .distinct()
              .orderBy('c.candle_name', 'asc')
          ).as('candleNames'),
          jsonArrayFrom(
            eb
              .selectFrom('candles as c')
              .select(['c.candle_brand as candleBrand'])
              .distinct()
              .orderBy('c.candle_brand', 'asc')
          ).as('candleBrands'),
          jsonArrayFrom(
            eb
              .selectFrom('fragrances as f')
              .select(['f.fragrance_name as fragranceName'])
              .distinct()
              .orderBy('f.fragrance_name', 'asc')
          ).as('fragrances'),
          jsonArrayFrom(
            eb
              .selectFrom('fragrances as f')
              .select(['f.fragrance_note as fragranceNote'])
              .distinct()
              .orderBy('f.fragrance_note', 'asc')
          ).as('fragranceNotes'),
        ])
        .executeTakeFirst();

      await valkey.set('candleFilters', JSON.stringify({
        candleNames: filters?.candleNames.map(item => item.candleName),
        candleBrands: filters?.candleBrands.map(item => item.candleBrand),
        fragrances: filters?.fragrances.map(item => item.fragranceName),
        fragranceNotes: filters?.fragranceNotes.map(item => item.fragranceNote),
      }));

      if (process.env.NODE_ENV === 'development') {
        console.log('Candle filters added to cache:', filters);
      }

      return res.status(200).json({
        candleNames: filters?.candleNames.map(item => item.candleName),
        candleBrands: filters?.candleBrands.map(item => item.candleBrand),
        fragrances: filters?.fragrances.map(item => item.fragranceName),
        fragranceNotes: filters?.fragranceNotes.map(item => item.fragranceNote),
      });

    }


  } catch (error) {
    return res.status(500).json({ message: 'An unexpected error occurred.' });
  }
};