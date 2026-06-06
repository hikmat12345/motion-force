import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsNumber,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum FinanceChartType {
  CANDLESTICK = 'candlestick',
  LINE_CHART = 'line-chart',
  OHLC = 'ohlc',
  NUMBER_REVEAL = 'number-reveal',
  MARKET_SUMMARY = 'market-summary',
}

export class OhlcDataPoint {
  @IsNumber() date: number; // Unix timestamp
  @IsNumber() open: number;
  @IsNumber() high: number;
  @IsNumber() low: number;
  @IsNumber() close: number;
  @IsOptional() @IsNumber() volume?: number;
}

export class LineDataPoint {
  @IsNumber() date: number; // Unix timestamp
  @IsNumber() value: number;
  @IsOptional() @IsString() label?: string;
}

export class NumberRevealData {
  @IsNumber() from: number;
  @IsNumber() to: number;
  @IsOptional() @IsString() prefix?: string;  // e.g. "$"
  @IsOptional() @IsString() suffix?: string;  // e.g. "B"
  @IsOptional() @IsString() label?: string;
}

export class MarketSummaryItem {
  @IsString() ticker: string;
  @IsNumber() price: number;
  @IsNumber() change: number;        // absolute
  @IsNumber() changePercent: number; // %
}

export class CreateFinanceVideoDto {
  @IsEnum(FinanceChartType)
  chartType: FinanceChartType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  ticker?: string;

  /** OHLC / Candlestick data */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OhlcDataPoint)
  ohlcData?: OhlcDataPoint[];

  /** Line chart data */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LineDataPoint)
  lineData?: LineDataPoint[];

  /** Number reveal data */
  @IsOptional()
  @ValidateNested()
  @Type(() => NumberRevealData)
  numberReveal?: NumberRevealData;

  /** Market summary items */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MarketSummaryItem)
  marketItems?: MarketSummaryItem[];

  /** Color theme: 'dark' | 'light' | 'bloomberg' */
  @IsOptional()
  @IsString()
  theme?: string;

  /** Background color or gradient override */
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @IsOptional()
  @IsUrl()
  webhookUrl?: string;
}
