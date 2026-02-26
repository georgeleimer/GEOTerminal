"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type HistogramData,
  ColorType,
  type Time,
} from "lightweight-charts";

interface LightweightChartProps {
  candleData: CandlestickData<Time>[];
  volumeData: HistogramData<Time>[];
}

export default function LightweightChart({ candleData, volumeData }: LightweightChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#8888a0",
        fontSize: 10,
      },
      grid: {
        vertLines: { color: "#2a2a3a" },
        horzLines: { color: "#2a2a3a" },
      },
      crosshair: {
        vertLine: { color: "#3a3a5a", labelBackgroundColor: "#2a2a3a" },
        horzLine: { color: "#3a3a5a", labelBackgroundColor: "#2a2a3a" },
      },
      timeScale: {
        borderColor: "#2a2a3a",
        timeVisible: true,
      },
      rightPriceScale: {
        borderColor: "#2a2a3a",
      },
      handleScroll: { vertTouchDrag: false },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#00d672",
      downColor: "#ff4a4a",
      borderUpColor: "#00d672",
      borderDownColor: "#ff4a4a",
      wickUpColor: "#00d672",
      wickDownColor: "#ff4a4a",
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
    });

    chart.priceScale("volume").applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      chart.applyOptions({ width, height });
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (candleSeriesRef.current && candleData.length > 0) {
      candleSeriesRef.current.setData(candleData);
    }
    if (volumeSeriesRef.current && volumeData.length > 0) {
      volumeSeriesRef.current.setData(volumeData);
    }
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }, [candleData, volumeData]);

  return <div ref={containerRef} className="w-full h-full" />;
}
