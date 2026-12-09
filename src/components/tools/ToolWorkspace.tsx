import type { ComponentType } from "react";
import {
  EmiCalculator,
  GstCalculator,
  SipCalculator,
  IncomeTaxCalculator,
  PercentageCalculator,
  AgeCalculator,
  BmiCalculator,
  CompoundInterestCalculator,
  SalaryCalculator,
  FdRdCalculator,
  DateDifferenceCalculator,
  DiscountCalculator,
} from "./engines/CalculatorEngines";
import {
  WordCounterTool,
  CaseConverterTool,
  LoremIpsumTool,
  RemoveDuplicateLinesTool,
  TextToSlugTool,
  GrammarParaphraseTool,
  TextCompareTool,
} from "./engines/TextEngines";
import {
  ImageCompressorTool,
  ImageResizerTool,
  ImageConverterTool,
  ImageToPdfTool,
  BackgroundRemoverTool,
  PassportPhotoTool,
  QrCodeTool,
  ImageCropperTool,
} from "./engines/ImageEngines";
import {
  MergePdfTool,
  SplitPdfTool,
  CompressPdfTool,
  PdfToWordTool,
  WordToPdfTool,
  PdfToJpgTool,
} from "./engines/PdfEngines";
import {
  ResumeBuilderTool,
  CoverLetterTool,
  CgpaConverterTool,
  TypingSpeedTool,
  BiodataMakerTool,
} from "./engines/CareerEngines";
import {
  JsonFormatterTool,
  PasswordGeneratorTool,
  MetaTagGeneratorTool,
  KeywordDensityTool,
  Base64Tool,
  ColorPickerTool,
  UtmBuilderTool,
  RobotsTxtTool,
  AiTokenCounterTool,
  JwtDecoderTool,
} from "./engines/DevSeoEngines";
import {
  UnitConverterTool,
  CurrencyConverterTool,
  TamilFontConverterTool,
  TimeZoneConverterTool,
} from "./engines/ConverterEngines";

const ENGINE_MAP: Record<string, ComponentType> = {
  "emi-calculator": EmiCalculator,
  "gst-calculator": GstCalculator,
  "sip-calculator": SipCalculator,
  "income-tax-calculator": IncomeTaxCalculator,
  "percentage-calculator": PercentageCalculator,
  "age-calculator": AgeCalculator,
  "bmi-calculator": BmiCalculator,
  "compound-interest-calculator": CompoundInterestCalculator,
  "salary-calculator": SalaryCalculator,
  "fd-rd-calculator": FdRdCalculator,
  "date-difference-calculator": DateDifferenceCalculator,
  "discount-calculator": DiscountCalculator,

  "word-counter": WordCounterTool,
  "case-converter": CaseConverterTool,
  "lorem-ipsum-generator": LoremIpsumTool,
  "remove-duplicate-lines": RemoveDuplicateLinesTool,
  "text-to-slug": TextToSlugTool,
  "paraphrasing-grammar-checker": GrammarParaphraseTool,
  "text-compare": TextCompareTool,

  "image-compressor": ImageCompressorTool,
  "image-resizer": ImageResizerTool,
  "image-converter": ImageConverterTool,
  "image-to-pdf": ImageToPdfTool,
  "background-remover": BackgroundRemoverTool,
  "passport-photo-maker": PassportPhotoTool,
  "qr-code-generator": QrCodeTool,
  "image-cropper": ImageCropperTool,

  "merge-pdf": MergePdfTool,
  "split-pdf": SplitPdfTool,
  "compress-pdf": CompressPdfTool,
  "pdf-to-word": PdfToWordTool,
  "word-to-pdf": WordToPdfTool,
  "pdf-to-jpg": PdfToJpgTool,

  "resume-builder": ResumeBuilderTool,
  "cover-letter-generator": CoverLetterTool,
  "cgpa-percentage-converter": CgpaConverterTool,
  "typing-speed-test": TypingSpeedTool,
  "biodata-maker": BiodataMakerTool,

  "json-formatter": JsonFormatterTool,
  "password-generator": PasswordGeneratorTool,
  "meta-tag-generator": MetaTagGeneratorTool,
  "keyword-density-checker": KeywordDensityTool,
  "base64-encoder-decoder": Base64Tool,
  "color-picker-hex-rgb": ColorPickerTool,
  "utm-link-builder": UtmBuilderTool,
  "robots-txt-generator": RobotsTxtTool,
  "ai-token-counter": AiTokenCounterTool,
  "jwt-decoder": JwtDecoderTool,

  "unit-converter": UnitConverterTool,
  "currency-converter": CurrencyConverterTool,
  "tamil-font-converter": TamilFontConverterTool,
  "time-zone-converter": TimeZoneConverterTool,
};

export function ToolWorkspace({ slug }: { slug: string }) {
  const Engine = ENGINE_MAP[slug];
  if (!Engine) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        Tool workspace could not be loaded.
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
      <Engine />
    </div>
  );
}
