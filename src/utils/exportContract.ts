import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { ContractData, EscrowCalculation } from '../types/contract';
import { buildContractArticles } from '../data/contractContent';
import {
  formatEUR,
  getNotaryFeePayerLabel,
  getPricingModeLabel,
  getVatRegimeLabel,
  TRANSACTION_CATEGORY_LABELS,
} from '../data/defaultContract';

const FONT_SERIF = 'Georgia';
const COLOR_INK = '1C1917';
const COLOR_BODY = '292524';
const COLOR_MUTED = '57534E';
const COLOR_LAPIS = '1E3A5F';
const COLOR_BRONZE = '78350F';
const COLOR_BORDER = 'CFC8BA';
const COLOR_SHADE = 'F5F2EC';

const THIN_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLOR_BORDER,
};

const NO_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};

const CELL_PADDING = {
  top: 100,
  bottom: 100,
  left: 140,
  right: 140,
};

function textRun(
  text: string,
  options: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    color?: string;
    font?: string;
  } = {}
): TextRun {
  return new TextRun({
    text,
    bold: options.bold,
    italics: options.italics,
    size: options.size ?? 20, // 10pt default
    color: options.color ?? COLOR_BODY,
    font: options.font ?? FONT_SERIF,
  });
}

function sectionHeading(text: string, accentColor = COLOR_INK): Paragraph {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 260, after: 110 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 6,
        color: COLOR_BORDER,
        space: 4,
      },
    },
    children: [
      textRun(text, {
        bold: true,
        size: 23, // 11.5pt
        color: accentColor,
      }),
    ],
  });
}

function annexHeader(kicker: string, title: string): Paragraph[] {
  return [
    new Paragraph({
      spacing: { before: 0, after: 60 },
      children: [textRun(kicker, { size: 17, color: COLOR_MUTED, italics: true })],
    }),
    new Paragraph({
      keepNext: true,
      spacing: { before: 0, after: 180 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 8,
          color: COLOR_INK,
          space: 6,
        },
      },
      children: [textRun(title, { bold: true, size: 28, color: COLOR_INK })],
    }),
  ];
}

function keyValueTable(rows: Array<[string, string]>, highlightLast = false): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(([label, value], index) => {
      const isHighlighted = highlightLast && index === rows.length - 1;
      return new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: 34, type: WidthType.PERCENTAGE },
            margins: CELL_PADDING,
            shading: {
              type: ShadingType.CLEAR,
              fill: COLOR_SHADE,
              color: 'auto',
            },
            borders: {
              top: THIN_BORDER,
              bottom: THIN_BORDER,
              left: THIN_BORDER,
              right: THIN_BORDER,
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0 },
                children: [
                  textRun(label, {
                    bold: true,
                    size: 18,
                    color: isHighlighted ? COLOR_BRONZE : COLOR_INK,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 66, type: WidthType.PERCENTAGE },
            margins: CELL_PADDING,
            borders: {
              top: THIN_BORDER,
              bottom: THIN_BORDER,
              left: THIN_BORDER,
              right: THIN_BORDER,
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 0, line: 280 },
                children: [
                  textRun(value, {
                    size: 18,
                    bold: isHighlighted,
                    color: isHighlighted ? COLOR_BRONZE : COLOR_BODY,
                  }),
                ],
              }),
            ],
          }),
        ],
      });
    }),
  });
}

function signatureTable(
  place: string,
  date: string,
  clientRep: string,
  providerRep: string,
  includePlaceDate = true
): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];
  if (includePlaceDate) {
    blocks.push(
      new Paragraph({
        spacing: { before: 360, after: 480 },
        keepNext: true,
        children: [
          textRun('V '),
          textRun(place, { bold: true, color: COLOR_INK }),
          textRun(', dňa '),
          textRun(date, { bold: true, color: COLOR_INK }),
        ],
      })
    );
  } else {
    blocks.push(new Paragraph({ spacing: { before: 420, after: 0 }, children: [] }));
  }

  blocks.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 200, bottom: 40, left: 80, right: 200 },
              borders: { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 40 },
                  children: [textRun('____________________________________', { color: COLOR_INK })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 20 },
                  children: [textRun('Objednávateľ', { bold: true, size: 19, color: COLOR_INK })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0 },
                  children: [textRun(clientRep, { size: 17, color: COLOR_MUTED })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 200, bottom: 40, left: 200, right: 80 },
              borders: { top: NO_BORDER, bottom: NO_BORDER, left: NO_BORDER, right: NO_BORDER },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 40 },
                  children: [textRun('____________________________________', { color: COLOR_INK })],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 20 },
                  children: [
                    textRun('Poskytovateľ (akvizičný manažér)', {
                      bold: true,
                      size: 19,
                      color: COLOR_INK,
                    }),
                  ],
                }),
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0 },
                  children: [textRun(providerRep, { size: 17, color: COLOR_MUTED })],
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );

  return blocks;
}

export function buildContractPlainText(
  data: ContractData,
  calc: EscrowCalculation
): string {
  const articles = buildContractArticles(data, calc);
  const lines: string[] = [];

  lines.push('ZMLUVA O OBCHODNEJ A AKVIZIČNEJ SPOLUPRÁCI');
  lines.push('uzatvorená podľa § 269 ods. 2 zákona č. 513/1991 Zb. Obchodný zákonník');
  lines.push(`Číslo zmluvy: ${data.contractNumber}`);
  lines.push('');
  lines.push('ZMLUVNÉ STRANY:');
  lines.push('');
  lines.push('1. OBJEDNÁVATEĽ:');
  lines.push(`Obchodné meno / Meno: ${data.client.name}`);
  lines.push(`Sídlo / Adresa: ${data.client.seat}`);
  lines.push(`IČO: ${data.client.ico} | DIČ: ${data.client.dic} | IČ DPH: ${data.client.icdph}`);
  lines.push(`Registrácia: ${data.client.register}`);
  lines.push(`Zastúpený: ${data.client.representative}`);
  lines.push(`E-mail: ${data.client.email} | Tel.: ${data.client.phone}`);
  lines.push(`Bankové spojenie: ${data.client.bank}, IBAN: ${data.client.iban}`);
  lines.push('(ďalej len „Objednávateľ“)');
  lines.push('');
  lines.push('a');
  lines.push('');
  lines.push('2. POSKYTOVATEĽ (Akvizičný manažér):');
  lines.push(`Obchodné meno / Meno: ${data.provider.name}`);
  lines.push(`Sídlo / Adresa: ${data.provider.seat}`);
  lines.push(`IČO: ${data.provider.ico} | DIČ: ${data.provider.dic} | IČ DPH: ${data.provider.icdph}`);
  lines.push(`Registrácia: ${data.provider.register}`);
  lines.push(`Zastúpený: ${data.provider.representative}`);
  lines.push(`E-mail: ${data.provider.email} | Tel.: ${data.provider.phone}`);
  lines.push(`Bankové spojenie: ${data.provider.bank}, IBAN: ${data.provider.iban}`);
  lines.push('(ďalej len „Poskytovateľ“)');
  lines.push('');
  lines.push('────────────────────────────────────────────────────────');
  lines.push('');

  for (const article of articles) {
    lines.push(`${article.number}: ${article.title}`);
    lines.push('');
    for (const clause of article.clauses) {
      lines.push(`${clause.code} ${clause.text}`);
      if (clause.subitems && clause.subitems.length > 0) {
        for (const sub of clause.subitems) {
          lines.push(`   ${sub}`);
        }
      }
      lines.push('');
    }
  }

  lines.push('────────────────────────────────────────────────────────');
  lines.push(`V ${data.placeOfSigning}, dňa ${data.dateOfSigning}`);
  lines.push('');
  lines.push('Za Objednávateľa: ___________________________');
  lines.push(`${data.client.representative}`);
  lines.push('');
  lines.push('Za Poskytovateľa: ___________________________');
  lines.push(`${data.provider.representative}`);

  return lines.join('\n');
}

export async function downloadContractDocx(
  data: ContractData,
  calc: EscrowCalculation
): Promise<void> {
  const articles = buildContractArticles(data, calc);
  const isDeferred = data.pricingMode === 'deferred_recommendation';

  const bodyChildren: Array<Paragraph | Table> = [
    // Title block
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 80 },
      children: [
        textRun(`NÁVRH ZMLUVY · EVIDENČNÉ ČÍSLO ${data.contractNumber}`, {
          size: 16,
          color: COLOR_MUTED,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 100 },
      children: [
        textRun('ZMLUVA O OBCHODNEJ A AKVIZIČNEJ SPOLUPRÁCI', {
          bold: true,
          size: 32, // 16pt
          color: COLOR_INK,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 280 },
      border: {
        bottom: {
          style: BorderStyle.SINGLE,
          size: 12,
          color: COLOR_INK,
          space: 10,
        },
      },
      children: [
        textRun(
          'uzatvorená ako nepomenovaná zmluva podľa § 269 ods. 2 zákona č. 513/1991 Zb. Obchodný zákonník v znení neskorších predpisov',
          { italics: true, size: 19, color: COLOR_MUTED }
        ),
      ],
    }),

    // Parties 2-column table
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 140, bottom: 140, left: 160, right: 160 },
              shading: { type: ShadingType.CLEAR, fill: COLOR_SHADE, color: 'auto' },
              borders: {
                top: THIN_BORDER,
                bottom: THIN_BORDER,
                left: THIN_BORDER,
                right: THIN_BORDER,
              },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 70 },
                  children: [
                    textRun('1. OBJEDNÁVATEĽ', {
                      bold: true,
                      size: 17,
                      color: COLOR_MUTED,
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 40 },
                  children: [textRun(data.client.name, { bold: true, size: 19, color: COLOR_INK })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`Sídlo: ${data.client.seat}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [
                    textRun(`IČO: ${data.client.ico} · DIČ: ${data.client.dic}`, { size: 18 }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`IČ DPH: ${data.client.icdph}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(data.client.register, { size: 17, color: COLOR_MUTED })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`Zastúpený: ${data.client.representative}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`E-mail: ${data.client.email}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 40 },
                  children: [
                    textRun(`IBAN: ${data.client.iban} (${data.client.bank})`, { size: 17 }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 0 },
                  children: [
                    textRun('(ďalej len „Objednávateľ“)', {
                      italics: true,
                      size: 17,
                      color: COLOR_MUTED,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 140, bottom: 140, left: 160, right: 160 },
              shading: { type: ShadingType.CLEAR, fill: COLOR_SHADE, color: 'auto' },
              borders: {
                top: THIN_BORDER,
                bottom: THIN_BORDER,
                left: THIN_BORDER,
                right: THIN_BORDER,
              },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 70 },
                  children: [
                    textRun('2. POSKYTOVATEĽ (AKVIZIČNÝ MANAŽÉR)', {
                      bold: true,
                      size: 17,
                      color: COLOR_LAPIS,
                    }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 40 },
                  children: [
                    textRun(data.provider.name, { bold: true, size: 19, color: COLOR_INK }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`Sídlo: ${data.provider.seat}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [
                    textRun(`IČO: ${data.provider.ico} · DIČ: ${data.provider.dic}`, { size: 18 }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`IČ DPH: ${data.provider.icdph}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(data.provider.register, { size: 17, color: COLOR_MUTED })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`Zastúpený: ${data.provider.representative}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 25 },
                  children: [textRun(`E-mail: ${data.provider.email}`, { size: 18 })],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 40 },
                  children: [
                    textRun(`IBAN: ${data.provider.iban} (${data.provider.bank})`, { size: 17 }),
                  ],
                }),
                new Paragraph({
                  spacing: { before: 0, after: 0 },
                  children: [
                    textRun('(ďalej len „Poskytovateľ“)', {
                      italics: true,
                      size: 17,
                      color: COLOR_MUTED,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ];

  // All 12 Contract Articles
  for (const article of articles) {
    bodyChildren.push(sectionHeading(`${article.number} — ${article.title}`));
    for (const clause of article.clauses) {
      bodyChildren.push(
        new Paragraph({
          alignment: AlignmentType.BOTH,
          spacing: { before: 0, after: 95, line: 295 },
          children: [
            textRun(`${clause.code} `, { bold: true, color: COLOR_INK }),
            textRun(clause.text),
          ],
        })
      );
      if (clause.subitems && clause.subitems.length > 0) {
        for (const sub of clause.subitems) {
          bodyChildren.push(
            new Paragraph({
              alignment: AlignmentType.BOTH,
              indent: { left: 420 },
              spacing: { before: 0, after: 60, line: 280 },
              children: [textRun(sub, { size: 19, color: '44403C' })],
            })
          );
        }
      }
    }
  }

  // Contract Signature Block
  bodyChildren.push(
    ...signatureTable(
      data.placeOfSigning,
      data.dateOfSigning,
      data.client.representative,
      data.provider.representative,
      true
    )
  );

  // ── Príloha č. 1 ──────────────────────────────────────────────────────────
  bodyChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    ...annexHeader(
      `Príloha č. 1 k Zmluve č. ${data.contractNumber}`,
      'Špecifikácia Predmetu prevodu a cenový list'
    )
  );

  const annex1Rows: Array<[string, string]> = [
    ['Kategória transakcie', TRANSACTION_CATEGORY_LABELS[data.transactionCategory]],
    ['Presný opis Predmetu prevodu', data.transactionSubject],
    [
      'Spôsob určenia Kúpnej ceny',
      `${getPricingModeLabel(data.pricingMode)}${
        isDeferred
          ? ` (min. ${data.priceRecommendationNoticeDays} dní pred podpisom Hlavnej zmluvy)`
          : ''
      }`,
    ],
    ['Pevná Cena Objednávateľa', formatEUR(calc.clientBasePrice)],
    [
      isDeferred
        ? 'Modelová Kúpna cena (konečná sa odporučí neskôr)'
        : 'Ponúkaná Kúpna cena (Kupujúci)',
      formatEUR(calc.buyerTotalPayment),
    ],
    ['Režim DPH na Odmene', getVatRegimeLabel(data.vatRegime, data.vatRate)],
    [
      isDeferred
        ? 'Modelová Odmena na výplatu z úschovy'
        : 'Odmena na výplatu z notárskej úschovy',
      `${formatEUR(calc.providerTotalInvoice)} (základ bez DPH: ${formatEUR(calc.providerNetRevenue)}, DPH ${data.vatRate} %: ${formatEUR(calc.providerVatAmount)})`,
    ],
  ];

  if (data.includeCoProviderOption) {
    annex1Rows.push([
      'Delenie Odmeny (ďalšia s.r.o. v 2. zápisnici)',
      `Pôvodný Poskytovateľ (${calc.primaryProviderSharePercent} %): ${formatEUR(calc.primaryProviderShareAmount)} · Ďalší Poskytovateľ — ${data.coProviderName}, IČO: ${data.coProviderIco} (${data.coProviderSharePercent} %): ${formatEUR(calc.coProviderShareAmount)}`,
    ]);
  }

  annex1Rows.push(
    ['Dohodnutý Notársky úrad', `${data.notaryName}, ${data.notaryOfficeAddress}`],
    ['Úhrada poplatkov za notársku úschovu', getNotaryFeePayerLabel(data.notaryFeePaidBy)],
    [
      'Ochranné obdobie / Konkurenčná doložka',
      `${data.protectionMonths} mesiacov / ${data.nonCompeteMonths} mesiacov`,
    ],
    [
      'Zmluvná pokuta pri obídení Poskytovateľa',
      `${formatEUR(calc.penaltyAmount)} (najvyššia zo súm: ${data.penaltyPercent} % ceny, ${data.circumventionFeeMultiplier}× Odmena, min. ${formatEUR(data.penaltyMinEUR)})`,
    ]
  );

  bodyChildren.push(
    keyValueTable(annex1Rows, true),
    ...signatureTable(
      data.placeOfSigning,
      data.dateOfSigning,
      data.client.representative,
      data.provider.representative,
      false
    )
  );

  // ── Príloha č. 2 ──────────────────────────────────────────────────────────
  bodyChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    ...annexHeader(
      `Príloha č. 2 k Zmluve č. ${data.contractNumber} · Evidenčné číslo ${data.sampleRegistrationId}`,
      'Evidenčný a registračný list oznámeného Kupujúceho'
    ),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 180, line: 290 },
      children: [
        textRun(
          `V súlade s Článkom IV Zmluvy o obchodnej a akvizičnej spolupráci č. ${data.contractNumber} Poskytovateľ týmto písomne oznamuje a registruje nižšie uvedeného potenciálneho Kupujúceho. Dňom odoslania tohto listu na určenú e-mailovú adresu Objednávateľa (${data.notificationEmailClient}) začína plynúť ${data.priorContactProofDays}-dňová lehota na prípadné preukázanie skoršieho aktívneho kontaktu a ochranné obdobie v trvaní ${data.protectionMonths} mesiacov.`,
          { size: 19 }
        ),
      ],
    }),
    keyValueTable([
      ['Dátum oznámenia (Okamih registrácie)', data.sampleRegistrationDate],
      ['Identifikácia Kupujúceho', data.sampleBuyerName],
      ['IČO / dátum narodenia', data.sampleBuyerIco],
      ['Kontaktná osoba', data.sampleBuyerContactPerson],
      ['E-mail / Telefón', `${data.sampleBuyerEmail} · ${data.sampleBuyerPhone}`],
      [
        isDeferred ? 'Konečná Kúpna cena' : 'Komunikovaná Kúpna cena',
        isDeferred
          ? 'Bude odporúčaná Poskytovateľom pred uzatvorením Kúpnej zmluvy (Čl. III ods. 3.2)'
          : formatEUR(data.sampleBuyerOfferPrice),
      ],
      ['Predmet prevodu', data.transactionSubject],
    ]),
    new Paragraph({
      spacing: { before: 220, after: 0, line: 280 },
      alignment: AlignmentType.BOTH,
      children: [
        textRun('Upozornenie na ochranu kontaktu: ', {
          bold: true,
          size: 18,
          color: COLOR_BRONZE,
        }),
        textRun(
          `Na uvedeného Kupujúceho a všetky jeho prepojené osoby (§ 66a OBZ, §§ 116–117 OZ, zhodný konečný užívateľ výhod) sa vzťahuje prísna konkurenčná doložka a zákaz priameho obchodu podľa Článku VI Zmluvy. Pri obídení Poskytovateľa vzniká nárok na zmluvnú pokutu najmenej vo výške ${formatEUR(calc.penaltyAmount)} bez vplyvu na nárok na Odmenu a náhradu škody.`,
          { size: 18 }
        ),
      ],
    })
  );

  // ── Príloha č. 3 ──────────────────────────────────────────────────────────
  bodyChildren.push(
    new Paragraph({ children: [new PageBreak()] }),
    ...annexHeader(
      `Príloha č. 3 k Zmluve č. ${data.contractNumber}`,
      'Rámcové podmienky dvoch notárskych zápisníc'
    ),
    new Paragraph({
      spacing: { before: 0, after: 180 },
      children: [
        textRun(
          `Zadanie pre notársky úrad: ${data.notaryName}, ${data.notaryOfficeAddress} (podľa § 70 a nasl. zákona č. 323/1992 Zb. Notársky poriadok)`,
          { size: 19, color: COLOR_MUTED, italics: true }
        ),
      ],
    }),
    sectionHeading('Zápisnica č. 1 — Hlavný prevod (Kupujúci ↔ Objednávateľ)'),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Zložená suma: ', { bold: true, color: COLOR_INK }),
        textRun(
          `celá ${isDeferred ? 'konečná ' : ''}Kúpna cena (${isDeferred ? 'modelovo ' : ''}${formatEUR(calc.buyerTotalPayment)}) zložená Kupujúcim na osobitný notársky účet.`
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Odkladacie podmienky uvoľnenia: ', { bold: true, color: COLOR_INK }),
        textRun(
          'predloženie právoplatného rozhodnutia o povolení vkladu do katastra nehnuteľností (alebo zápisu zmeny spoločníka v obchodnom registri SR) bez ťarchy.'
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Povinný krížový odkaz: ', { bold: true, color: COLOR_BRONZE }),
        textRun(
          '„Zložená Kúpna cena bude Notárom rozdelená a vyplatená priamo oprávneným príjemcom v súlade s neodvolateľným príkazom Objednávateľa obsiahnutým v Notárskej zápisnici č. 2 spísanej v ten istý deň pod sp. zn. N .../2026.“',
          { italics: true }
        ),
      ],
    }),
    sectionHeading(
      'Zápisnica č. 2 — Rozdelenie ceny a Odmena (Poskytovateľ ↔ Objednávateľ)',
      COLOR_LAPIS
    ),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Odkaz na Zápisnicu č. 1: ', { bold: true, color: COLOR_INK }),
        textRun(
          `priamo identifikuje zloženú ${isDeferred ? 'konečnú ' : ''}Kúpnu cenu u toho istého Notára${
            isDeferred ? ' (potvrdenú v Cenovom odporúčaní podľa Čl. III ods. 3.2 Zmluvy)' : ''
          }.`
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Prvá výplata (Objednávateľ): ', { bold: true, color: COLOR_INK }),
        textRun(`${formatEUR(calc.clientNetReceipt)} na účet ${data.client.iban}.`),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun(
          `Druhá výplata (pôvodný Poskytovateľ — ${isDeferred ? 'zvyšný rozdiel cien' : 'Odmena'}): `,
          { bold: true, color: COLOR_LAPIS }
        ),
        textRun(
          `${formatEUR(data.includeCoProviderOption ? calc.primaryProviderShareAmount : calc.providerTotalInvoice)}${
            data.includeCoProviderOption
              ? ` (${calc.primaryProviderSharePercent} % z celkovej Odmeny ${formatEUR(calc.providerTotalInvoice)})`
              : ''
          } na účet ${data.provider.iban}.`
        ),
      ],
    })
  );

  if (data.includeCoProviderOption) {
    bodyChildren.push(
      new Paragraph({
        alignment: AlignmentType.BOTH,
        spacing: { before: 0, after: 80, line: 285 },
        children: [
          textRun(`Tretia výplata (ďalší Poskytovateľ — ${data.coProviderName}): `, {
            bold: true,
            color: COLOR_INK,
          }),
          textRun(
            `${formatEUR(calc.coProviderShareAmount)} (${data.coProviderSharePercent} % z Odmeny) na účet ${data.coProviderIban}. Pristúpi k 2. zápisnici a vystaví samostatnú faktúru.`
          ),
        ],
      })
    );
  }

  bodyChildren.push(
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 80, line: 285 },
      children: [
        textRun('Neodvolateľnosť: ', { bold: true, color: COLOR_INK }),
        textRun(
          `pokyn nemožno jednostranne zmeniť ani odvolať bez úradne osvedčeného písomného súhlasu pôvodného Poskytovateľa. Lehota na výplatu: do ${data.escrowReleaseDays} pracovných dní.`
        ),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.BOTH,
      spacing: { before: 0, after: 0, line: 285 },
      children: [
        textRun('Odporúčané posilnenie (§ 45 Exekučného poriadku): ', {
          bold: true,
          color: COLOR_INK,
        }),
        textRun(
          `samostatný odsek o súhlase s priamou vykonateľnosťou záväzku na úhradu zmluvnej pokuty (${formatEUR(calc.penaltyAmount)}) v prípade obídenia Poskytovateľa.`
        ),
      ],
    })
  );

  const doc = new Document({
    creator: 'AkvizíciaLex',
    title: `Zmluva o obchodnej a akvizičnej spolupráci ${data.contractNumber}`,
    description:
      'Návrh nepomenovanej zmluvy o obchodnej a akvizičnej spolupráci podľa § 269 ods. 2 Obchodného zákonníka SR vrátane príloh 1 až 3.',
    styles: {
      default: {
        document: {
          run: {
            font: FONT_SERIF,
            size: 20,
            color: COLOR_BODY,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 11906, // A4 width in twips
              height: 16838, // A4 height in twips
            },
            margin: {
              top: 1134, // 20mm
              bottom: 1134,
              left: 1134,
              right: 1134,
              header: 567,
              footer: 567,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  textRun(
                    `Zmluva o obchodnej a akvizičnej spolupráci · č. ${data.contractNumber}`,
                    { size: 15, color: COLOR_MUTED, italics: true }
                  ),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  textRun('Strana ', { size: 15, color: COLOR_MUTED }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_SERIF,
                    size: 15,
                    color: COLOR_MUTED,
                  }),
                  textRun(' z ', { size: 15, color: COLOR_MUTED }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_SERIF,
                    size: 15,
                    color: COLOR_MUTED,
                  }),
                ],
              }),
            ],
          }),
        },
        children: bodyChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Zmluva-obchodna-spolupraca-${data.contractNumber.replace(/\//g, '-')}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
