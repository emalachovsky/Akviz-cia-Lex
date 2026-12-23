import type { ContractData, EscrowCalculation } from '../types/contract';
import {
  formatEUR,
  getNotaryFeePayerLabel,
  getVatRegimeLabel,
} from '../data/defaultContract';

export interface ContractSubitemEntry {
  key: string;
  text: string;
  isOverridden: boolean;
}

export interface ContractArticle {
  number: string;
  title: string;
  clauses: Array<{
    code: string;
    key: string;
    text: string;
    isOverridden?: boolean;
    subitems?: string[];
    subitemEntries?: ContractSubitemEntry[];
  }>;
  lawyerNote: {
    heading: string;
    body: string;
    riskLevel: 'critical' | 'protection' | 'tax';
  };
}

export function getClauseKey(articleNumber: string, clauseCode: string): string {
  return `${articleNumber}::${clauseCode}`;
}

export function getSubitemKey(
  articleNumber: string,
  clauseCode: string,
  index: number
): string {
  return `${articleNumber}::${clauseCode}::sub::${index}`;
}

export function buildContractArticles(
  data: ContractData,
  calc: EscrowCalculation
): ContractArticle[] {
  const articles = buildRawContractArticles(data, calc);
  const overrides = data.clauseOverrides ?? {};
  const subOverrides = data.subitemOverrides ?? {};
  const deleted = new Set(data.deletedClauses ?? []);

  return articles.map((article) => ({
    ...article,
    clauses: article.clauses
      .filter((clause) => !deleted.has(getClauseKey(article.number, clause.code)))
      .map((clause) => {
        const key = getClauseKey(article.number, clause.code);
        const hasOverride = Object.prototype.hasOwnProperty.call(overrides, key);
        const rawSubs = clause.subitems ?? [];
        const entries: ContractSubitemEntry[] = rawSubs
          .map((sub, idx) => {
            const subKey = getSubitemKey(article.number, clause.code, idx);
            const isSubOverridden = Object.prototype.hasOwnProperty.call(
              subOverrides,
              subKey
            );
            return {
              key: subKey,
              text: isSubOverridden ? subOverrides[subKey] : sub,
              isOverridden: isSubOverridden,
            };
          })
          .filter((entry) => entry.text.trim().length > 0);

        return {
          ...clause,
          key,
          text: hasOverride ? overrides[key] : clause.text,
          isOverridden: hasOverride,
          subitems: rawSubs.length > 0 ? entries.map((e) => e.text) : undefined,
          subitemEntries: rawSubs.length > 0 ? entries : undefined,
        };
      }),
  }));
}

interface RawContractArticle {
  number: string;
  title: string;
  clauses: Array<{
    code: string;
    text: string;
    subitems?: string[];
  }>;
  lawyerNote: {
    heading: string;
    body: string;
    riskLevel: 'critical' | 'protection' | 'tax';
  };
}

function buildRawContractArticles(
  data: ContractData,
  calc: EscrowCalculation
): RawContractArticle[] {
  const isDeferred = data.pricingMode === 'deferred_recommendation';

  const vatClause =
    data.vatRegime === 'non_payer'
      ? `Výpočet a fakturácia Odmeny Poskytovateľa sa v momente vystavenia faktúry riadia príslušnými platnými právnymi predpismi o dani z pridanej hodnoty (najmä zákonom č. 222/2004 Z. z. o DPH). Ak Poskytovateľ ku dňu dodania služby nie je platiteľom DPH, Odmena predstavuje konečnú cenu.`
      : data.vatRegime === 'gross_included'
        ? `Výpočet, uplatnenie DPH a fakturácia Odmeny Poskytovateľa sa v momente vystavenia faktúry riadia príslušnými platnými právnymi predpismi o dani z pridanej hodnoty (najmä zákonom č. 222/2004 Z. z. o DPH v znení účinnom ku dňu dodania služby). Odmena určená podľa tohto Článku zahŕňa prípadnú DPH v aktuálnej zákonnej sadzbe (brutto).`
        : `Výpočet, uplatnenie DPH a fakturácia Odmeny Poskytovateľa sa v momente vystavenia faktúry riadia príslušnými platnými právnymi predpismi o dani z pridanej hodnoty (najmä zákonom č. 222/2004 Z. z. o DPH v znení účinnom ku dňu dodania služby). K Odmene určenej podľa tohto Článku bude pripočítaná prípadná DPH v aktuálnej zákonnej sadzbe (netto + DPH).`;

  const priceFloorClause = data.includePriceFloorProtection
    ? isDeferred
      ? `Ak sa Objednávateľ a Kupujúci po doručení Cenového odporúčania Poskytovateľa dohodnú na znížení konečnej Kúpnej ceny oproti odporúčanej Kúpnej cene bez predchádzajúceho výslovného písomného súhlasu Poskytovateľa, nemá takéto zníženie vplyv na nárok Poskytovateľa na Odmenu vypočítanú z odporúčanej Kúpnej ceny; rozdiel do výšky pôvodne vypočítanej Odmeny znáša zo svojho podielu výlučne Objednávateľ, ak sa Zmluvné strany nedohodnú písomne inak.`
      : `Ak sa Objednávateľ a Kupujúci po oznámení Kupujúceho dohodnú na znížení Kúpnej ceny oproti cene predloženej Poskytovateľom bez predchádzajúceho výslovného písomného súhlasu Poskytovateľa, nemá takéto zníženie vplyv na nárok Poskytovateľa na Odmenu; rozdiel do výšky pôvodne dohodnutej Odmeny znáša zo svojho podielu výlučne Objednávateľ, ak sa Zmluvné strany nedohodnú písomne inak.`
    : `Akékoľvek zníženie konečnej Kúpnej ceny oproti cene odporúčanej alebo predloženej Poskytovateľom podlieha písomnej dohode Objednávateľa a Poskytovateľa, ktorá určí upravený pomer rozdelenia finančných prostriedkov v notárskej úschove ešte pred podpisom Kúpnej zmluvy.`;

  const nonSolicitationClause = data.includeNonSolicitation
    ? `Počas trvania Ochranného obdobia sa Objednávateľ zaväzuje nevykonávať kroky smerujúce k priamemu alebo nepriamemu obídeniu Poskytovateľa, nekontaktovať predstaveného Kupujúceho za účelom uzatvorenia Hlavnej zmluvy bez účasti Poskytovateľa a neposkytovať informácie o transakčnej štruktúre alebo kontaktoch tretím osobám za účelom vylúčenia nároku Poskytovateľa na Odmenu.`
    : `Zmluvné strany sa zaväzujú postupovať v súlade so zásadami poctivého obchodného styku (§ 265 Obchodného zákonníka) a zdržať sa konania, ktoré by zmarilo účel tejto Zmluvy.`;

  const disputeClause =
    data.disputeForum === 'arbitration'
      ? `Všetky spory, ktoré vzniknú z tejto Zmluvy alebo v súvislosti s ňou vrátane sporov o jej platnosť, výklad, porušenie alebo ukončenie, budú s konečnou platnosťou rozhodnuté v rozhodcovskom konaní pred stálym rozhodcovským súdom: ${data.arbitrationCourtName}, podľa jeho štatútu a rokovacieho poriadku jedným rozhodcom, pričom miestom rozhodcovského konania bude ${data.placeOfSigning} a jazykom konania slovenský jazyk.`
      : `Všetky spory vzniknuté z tejto Zmluvy alebo v súvislosti s ňou budú Zmluvné strany prednostne riešiť mimosúdne dohodou. Ak nedôjde k dohode do 30 dní odo dňa písomného uplatnenia nároku, na rozhodnutie sporu budú vecne a miestne príslušné všeobecné súdy Slovenskej republiky podľa príslušných ustanovení Civilného sporového poriadku.`;

  return [
    {
      number: 'Článok I',
      title: 'Úvodné ustanovenia a právna kvalifikácia zmluvy',
      clauses: [
        {
          code: '1.1.',
          text: `Táto Zmluva o obchodnej a akvizičnej spolupráci (ďalej len „Zmluva“) sa uzatvára ako nepomenovaná (inominátna) zmluva v zmysle ustanovenia § 269 ods. 2 zákona č. 513/1991 Zb. Obchodný zákonník v znení neskorších predpisov (ďalej len „Obchodný zákonník“), a to medzi podnikateľmi pri ich podnikateľskej činnosti v zmysle § 261 ods. 1 Obchodného zákonníka.`,
        },
        {
          code: '1.2.',
          text: `Zmluvné strany výslovne konštatujú a potvrdzujú, že táto Zmluva nie je zmluvou o sprostredkovaní podľa § 642 a nasl. Obchodného zákonníka, zmluvou o obchodnom zastúpení podľa § 652 a nasl. Obchodného zákonníka, príkaznou či mandátnou zmluvou, ani zmluvou o poskytovaní realitných služieb alebo viazanej živnosti sprostredkovania predaja, prenájmu a kúpy nehnuteľností podľa zákona č. 455/1991 Zb. o živnostenskom podnikaní.`,
        },
        {
          code: '1.3.',
          text: `Poskytovateľ vystupuje v rámci tejto Zmluvy ako nezávislý externý obchodný partner — akvizičný manažér. Táto Zmluva nezakladá pracovnoprávny vzťah, vzťah závislej práce v zmysle zákona č. 311/2001 Z. z. Zákonník práce, združenie podľa § 829 Občianskeho zákonníka ani oprávnenie Poskytovateľa konať v mene alebo na účet Objednávateľa, ak nie je v osobitnom písomnom splnomocnení uvedené inak.`,
        },
      ],
      lawyerNote: {
        heading: 'Kľúčová ochrana: § 269 ods. 2 OBZ',
        body: 'Výslovné vylúčenie §§ 642–651 OBZ a realitnej činnosti je nutným, nie však jediným predpokladom. V praxi nesmiete kupujúcemu podpisovať rezervačné zmluvy ani preberať zálohy — tým by došlo k rekvalifikácii na neoprávnenú realitnú činnosť (pokuta od živnostenského úradu).',
        riskLevel: 'critical',
      },
    },
    {
      number: 'Článok II',
      title: 'Predmet obchodnej spolupráce a vymedzenie úloh',
      clauses: [
        {
          code: '2.1.',
          text: `Predmetom tejto Zmluvy je vzájomná obchodná spolupráca spočívajúca vo výkone akvizičných, vyhľadávacích, marketingových a obchodno-konzultačných činností Poskytovateľa v prospech Objednávateľa s cieľom vyhľadať a identifikovať vhodného obchodného partnera — potenciálneho kupujúceho (ďalej len „Kupujúci“) pre realizáciu odplatného prevodu predmetu transakcie špecifikovaného v Prílohe č. 1 tejto Zmluvy (ďalej len „Predmet prevodu“): ${data.transactionSubject}.`,
        },
        {
          code: '2.2.',
          text: `Úlohou Poskytovateľa v pozícii akvizičného manažéra je najmä:`,
          subitems: [
            'a) prieskum trhu a cielené oslovovanie potenciálnych nadobúdateľov a investorov na vlastné náklady a vlastné podnikateľské riziko,',
            isDeferred
              ? 'b) prezentácia Predmetu prevodu potenciálnym Kupujúcim, vedenie obchodných rokovaní a odporúčanie konečnej Kúpnej ceny Objednávateľovi pred uzatvorením Hlavnej zmluvy postupom podľa Článku III,'
              : 'b) prezentácia Predmetu prevodu potenciálnym Kupujúcim za Kúpnu cenu stanovenú v súlade s Článkom III tejto Zmluvy,',
            'c) predbežné vyhodnotenie bonity a serióznosti záujmu Kupujúceho a koordinácia úvodnej obchodnej komunikácie,',
            'd) formálne oznámenie identifikačných a kontaktných údajov Kupujúceho Objednávateľovi postupom podľa Článku IV tejto Zmluvy,',
            'e) obchodná súčinnosť pri koordinácii podmienok transakcie a uzatvorenia dvoch notárskych zápisníc u príslušného notára.',
          ],
        },
        {
          code: '2.3.',
          text: `Úlohou Objednávateľa je najmä:`,
          subitems: [
            'a) poskytnúť Poskytovateľovi úplné, pravdivé a aktuálne informácie a podklady potrebné na prezentáciu Predmetu prevodu,',
            'b) bezodkladne informovať Poskytovateľa o právnych vadách, záložných právach, vecných bremenách, súdnych sporoch alebo akýchkoľvek zmenách týkajúcich sa Predmetu prevodu,',
            'c) zabezpečiť riadnu súčinnosť pri uzatvorení zmluvy o prevode (ďalej len „Hlavná zmluva“) a oboch notárskych zápisníc podľa Článku V tejto Zmluvy,',
            'd) zdržať sa akéhokoľvek konania smerujúceho k obchádzaniu práv Poskytovateľa podľa Článku VI tejto Zmluvy.',
          ],
        },
        {
          code: '2.4.',
          text: `Poskytovateľ neposkytuje právne služby podľa zákona č. 586/2003 Z. z. o advokácii, daňové poradenstvo ani znaleckú činnosť. Vyhotovenie Hlavnej zmluvy a notárskych zápisníc zabezpečia odborne spôsobilé osoby (advokát alebo notár).`,
        },
      ],
      lawyerNote: {
        heading: 'Substancia nad formou',
        body: 'Formulácia aktivít sa cielene drží rámca voľných živností (prieskum trhu, marketing, obchodné poradenstvo, akvizícia partnerov). Zahrnutie bodu 2.4 chráni Poskytovateľa pred neoprávneným výkonom advokácie a zodpovednosťou za právne vady Kúpnej zmluvy.',
        riskLevel: 'protection',
      },
    },
    {
      number: 'Článok III',
      title: 'Cenový mechanizmus, Odmena Poskytovateľa a daňové podmienky',
      clauses: [
        {
          code: '3.1.',
          text: `Objednávateľ stanovuje svoju pevnú minimálnu predajnú cenu za Predmet prevodu, ktorú má Objednávateľ obdržať po úspešnom uskutočnení transakcie (ďalej len „Cena Objednávateľa“). Pre aktuálny Predmet prevodu uvedený v Prílohe č. 1 je Cena Objednávateľa stanovená vo výške ${formatEUR(data.clientBasePrice)}.`,
        },
        ...(isDeferred
          ? [
              {
                code: '3.2.',
                text: `Určenie konečnej Kúpnej ceny pred uzatvorením Hlavnej zmluvy (odložené určenie ceny): Zmluvné strany výslovne konštatujú, že ku dňu podpisu tejto Zmluvy nie je konečná predajná cena pre Kupujúceho (ďalej len „Kúpna cena“) ešte známa ani pevne určená. Poskytovateľ je oprávnený rokovať s potenciálnymi Kupujúcimi a odporučí Objednávateľovi výšku Kúpnej ceny písomne alebo e-mailom (ďalej len „Cenové odporúčanie“) najmenej ${data.priceRecommendationNoticeDays} dní pred plánovaným uzatvorením Hlavnej zmluvy a notárskych zápisníc. Objednávateľ si zachováva právo rozhodnúť, či Hlavnú zmluvu za odporúčanú Kúpnu cenu uzavrie; ak však Kúpna cena dosahuje najmenej Cenu Objednávateľa a Objednávateľ transakciu s Kupujúcim uzavrie, záväzne platí vzorec výpočtu Odmeny podľa ods. 3.3.`,
              },
              {
                code: '3.3.',
                text: `Objektívne určiteľný výpočet Odmeny: V záujme zabezpečenia právnej určitosti tejto Zmluvy v zmysle § 269 ods. 2 Obchodného zákonníka sa Zmluvné strany dohodli, že zmluvnou odmenou Poskytovateľa (ďalej len „Odmena“) je vždy kladný rozdiel medzi konečnou Kúpnou cenou uvedenou v Hlavnej zmluve (uhradenou Kupujúcim do notárskej úschovy) a Cenou Objednávateľa:`,
                subitems: [
                  `Odmena = Konečná Kúpna cena (odporúčaná a uhradená Kupujúcim) − Cena Objednávateľa`,
                  `Modelový ilustratívny príklad (nepredstavuje záväznú konečnú cenu): ak bude odporúčaná Kúpna cena ${formatEUR(calc.offeredPurchasePrice)}, potom pri Cene Objednávateľa ${formatEUR(calc.clientBasePrice)} predstavuje Odmena ${formatEUR(Math.max(0, calc.grossSpread))}.`,
                ],
              },
              {
                code: '3.4.',
                text: `Daň z pridanej hodnoty (DPH): ${vatClause}`,
              },
              {
                code: '3.5.',
                text: priceFloorClause,
              },
              {
                code: '3.6.',
                text: `Nárok na Odmenu vzniká okamihom splnenia podmienok pre uvoľnenie peňažných prostriedkov z notárskej úschovy určených v Hlavnej zmluve a v príslušných notárskych zápisniciach podľa Článku V tejto Zmluvy. Dňom dodania služby pre účely zákona č. 222/2004 Z. z. o DPH je deň splnenia uvedených odkladacích podmienok a vzniku neodvolateľného nároku na výplatu z notárskej úschovy.`,
              },
              {
                code: '3.7.',
                text: data.includeCoProviderOption
                  ? `Poskytovateľ (príp. každý ďalší Poskytovateľ určený v Druhej notárskej zápisnici podľa Článku V ods. 5.3) vystaví Objednávateľovi samostatný riadny daňový doklad — faktúru na svoj príslušný podiel Odmeny so všetkými náležitosťami podľa platných právnych predpisov o DPH a účtovníctve bezodkladne, najneskôr do 15 dní odo dňa vzniku nároku na Odmenu. Splatnosť každej faktúry sa považuje za uhradenú okamihom bezhotovostného pripísania príslušnej sumy z notárskej úschovy na bankový účet uvedeného Poskytovateľa.`
                  : `Poskytovateľ vystaví Objednávateľovi riadny daňový doklad — faktúru na definitívnu sumu Odmeny so všetkými náležitosťami podľa § 74 zákona č. 222/2004 Z. z. o DPH (príp. účtovný doklad podľa zákona o účtovníctve) bezodkladne, najneskôr do 15 dní odo dňa vzniku nároku na Odmenu. Splatnosť faktúry sa považuje za uhradenú okamihom bezhotovostného pripísania Odmeny z notárskej úschovy na bankový účet Poskytovateľa uvedený v záhlaví tejto Zmluvy.`,
              },
              {
                code: '3.8.',
                text: `Každá zo Zmluvných strán znáša svoje vlastné náklady spojené s výkonom svojej činnosti podľa tejto Zmluvy (najmä marketingové, cestovné a administratívne náklady Poskytovateľa), ak nie je v Prílohe č. 1 písomne dohodnuté inak.`,
              },
            ]
          : [
              {
                code: '3.2.',
                text: `Poskytovateľ je oprávnený ponúknuť Predmet prevodu Kupujúcemu za celkovú kúpnu cenu vyššiu, než je Cena Objednávateľa (ďalej len „Kúpna cena“; v aktuálnej transakcii predbežne ${formatEUR(data.offeredPurchasePrice)}). Kladný rozdiel medzi skutočne dohodnutou a uhradenou Kúpnou cenou a Cenou Objednávateľa predstavuje zmluvnú odmenu Poskytovateľa (ďalej len „Odmena“):`,
                subitems: [
                  `Odmena = Kúpna cena (uhradená Kupujúcim) − Cena Objednávateľa`,
                  `Orientačný prepočet pre Prílohu č. 1: ${formatEUR(calc.offeredPurchasePrice)} − ${formatEUR(calc.clientBasePrice)} = ${formatEUR(Math.max(0, calc.grossSpread))}.`,
                ],
              },
              {
                code: '3.3.',
                text: `Daň z pridanej hodnoty (DPH): ${vatClause}`,
              },
              {
                code: '3.4.',
                text: priceFloorClause,
              },
              {
                code: '3.5.',
                text: `Nárok na Odmenu vzniká okamihom splnenia podmienok pre uvoľnenie peňažných prostriedkov z notárskej úschovy určených v Hlavnej zmluve a v príslušných notárskych zápisniciach podľa Článku V tejto Zmluvy. Dňom dodania služby pre účely zákona č. 222/2004 Z. z. o DPH je deň splnenia uvedených odkladacích podmienok a vzniku neodvolateľného nároku na výplatu z notárskej úschovy.`,
              },
              {
                code: '3.6.',
                text: data.includeCoProviderOption
                  ? `Poskytovateľ (príp. každý ďalší Poskytovateľ určený v Druhej notárskej zápisnici podľa Článku V ods. 5.3) vystaví Objednávateľovi samostatný riadny daňový doklad — faktúru na svoj príslušný podiel Odmeny so všetkými náležitosťami podľa platných právnych predpisov o DPH a účtovníctve bezodkladne, najneskôr do 15 dní odo dňa vzniku nároku na Odmenu. Splatnosť každej faktúry sa považuje za uhradenú okamihom bezhotovostného pripísania príslušnej sumy z notárskej úschovy na bankový účet uvedeného Poskytovateľa.`
                  : `Poskytovateľ vystaví Objednávateľovi riadny daňový doklad — faktúru na sumu Odmeny so všetkými náležitosťami podľa § 74 zákona č. 222/2004 Z. z. o DPH (príp. účtovný doklad podľa zákona o účtovníctve) bezodkladne, najneskôr do 15 dní odo dňa vzniku nároku na Odmenu. Splatnosť faktúry sa považuje za uhradenú okamihom bezhotovostného pripísania Odmeny z notárskej úschovy na bankový účet Poskytovateľa uvedený v záhlaví tejto Zmluvy.`,
              },
              {
                code: '3.7.',
                text: `Každá zo Zmluvných strán znáša svoje vlastné náklady spojené s výkonom svojej činnosti podľa tejto Zmluvy (najmä marketingové, cestovné a administratívne náklady Poskytovateľa), ak nie je v Prílohe č. 1 písomne dohodnuté inak.`,
              },
            ]),
      ],
      lawyerNote: {
        heading: isDeferred
          ? 'Platnosť pri neznámej konečnej cene + 23 % DPH'
          : 'Pozor na 23 % DPH a daňový základ',
        body: isDeferred
          ? `Aby bola zmluva bez finálnej ceny právne platná, stačí v nej zakotviť jednoznačný matematický vzorec určenia Odmeny (Konečná Kúpna cena − Cena Objednávateľa). Do podpisu Hlavnej zmluvy nevzniká žiadny zdaniteľný základ ani zálohová faktúra. Režim DPH: ${getVatRegimeLabel(data.vatRegime, data.vatRate)}.`
          : `Režim DPH: ${getVatRegimeLabel(data.vatRegime, data.vatRate)}. Z daňového hľadiska účtuje Objednávateľ celú Kúpnu cenu ako svoj výnos a Odmenu Poskytovateľa na základe faktúry ako svoj náklad. Pri nehnuteľnostiach či podieloch odporúčame vopred preveriť s daňovým poradcom režim DPH pri hlavnej transakcii.`,
        riskLevel: 'tax',
      },
    },
    {
      number: 'Článok IV',
      title: 'Postup oznamovania a registrácia Kupujúceho',
      clauses: [
        {
          code: '4.1.',
          text: `Poskytovateľ oznámi Objednávateľovi identifikačné a kontaktné údaje vytypovaného Kupujúceho elektronickou poštou (e-mailom) odoslanou z adresy Poskytovateľa (${data.notificationEmailProvider}) na adresu Objednávateľa (${data.notificationEmailClient}), a to buď priamo v tele e-mailovej správy alebo ako elektronickú prílohu (najmä formou vyplneného Evidenčného listu Kupujúceho podľa Prílohy č. 2 tejto Zmluvy).`,
        },
        {
          code: '4.2.',
          text: isDeferred
            ? `Oznámenie sa považuje za riadne doručené okamihom jeho odoslania na uvedenú e-mailovú adresu Objednávateľa s časovou pečiatkou servera (ďalej len „Okamih registrácie“). V oznámení Poskytovateľ uvedie minimálne obchodné meno/meno a priezvisko Kupujúceho, IČO alebo iný identifikátor (ak je známy), kontaktnú osobu a e-mail alebo telefónne číslo; konkrétnu konečnú Kúpnu cenu môže Poskytovateľ odporučiť až následne v Cenovom odporúčaní pred uzatvorením Hlavnej zmluvy (Článok III ods. 3.2).`
            : `Oznámenie sa považuje za riadne doručené okamihom jeho odoslania na uvedenú e-mailovú adresu Objednávateľa s časovou pečiatkou servera (ďalej len „Okamih registrácie“). V oznámení Poskytovateľ uvedie minimálne obchodné meno/meno a priezvisko Kupujúceho, IČO alebo iný identifikátor (ak je známy), kontaktnú osobu, e-mail alebo telefónne číslo a ponúkanú Kúpnu cenu (prípadne jej rámec).`,
        },
        {
          code: '4.3.',
          text: `Námietka predchádzajúceho kontaktu: Ak Objednávateľ tvrdí, že s oznámeným Kupujúcim viedol konkrétne a aktívne obchodné rokovania ohľadne prevodu toho istého Predmetu prevodu už pred Okamihom registrácie, je povinný túto skutočnosť písomne oznámiť Poskytovateľovi najneskôr do ${data.priorContactProofDays} pracovných dní odo dňa Okamihu registrácie a zároveň ju dôveryhodne preukázať (napr. e-mailovou komunikáciou, podpísanou dohodou o mlčanlivosti alebo zápisom z rokovania s datovaním predchádzajúcim Okamihu registrácie).`,
        },
        {
          code: '4.4.',
          text: `Ak Objednávateľ námietku podľa ods. 4.3 neuplatní včas alebo ju nepreukáže hodnoverným dôkazom, platí nevyvrátiteľná domnienka, že Kupujúci bol riadnym spôsobom predstavený Poskytovateľom a vzťahujú sa naňho ustanovenia o Odmene a ochrane podľa tejto Zmluvy.`,
        },
      ],
      lawyerNote: {
        heading: 'Dôkazné bremeno je na Objednávateľovi',
        body: `Lehota ${data.priorContactProofDays} pracovné dni zabraňuje účelovému tvrdeniu typu „toho sme už poznali“. Pasívne uloženie kontaktu v CRM alebo vizitka nestačí — vyžaduje sa preukázané aktívne rokovanie o konkrétnom predmete prevodu.`,
        riskLevel: 'protection',
      },
    },
    {
      number: 'Článok V',
      title: 'Realizácia obchodu u notára — mechanizmus dvoch notárskych zápisníc',
      clauses: [
        {
          code: '5.1.',
          text: `Zmluvné strany sa výslovne dohodli, že finančné vysporiadanie každej transakcie realizovanej s Kupujúcim oznámeným podľa Článku IV sa uskutoční bezvýhradne prostredníctvom notárskej úschovy peňazí podľa § 70 a nasl. zákona č. 323/1992 Zb. o notároch a notárskej činnosti (Notársky poriadok) u nestranného notára: ${data.notaryName}, ${data.notaryOfficeAddress} (ďalej len „Notár“), ak sa Zmluvné strany písomne nedohodnú na inom Notárovi.`,
        },
        {
          code: '5.2.',
          text: `Za účelom zabezpečenia právnej istoty všetkých účastníkov a presného rozdelenia Kúpnej ceny sa u Notára vyhotovia a uzatvoria dve vzájomne obsahovo prepojené a synchronizované notárske zápisnice o notárskej úschove (príp. o právnych úkonoch a neodvolateľných platobných pokynoch):`,
          subitems: [
            `a) Prvá notárska zápisnica (medzi Kupujúcim a Objednávateľom): upravuje zloženie celej konečnej Kúpnej ceny Kupujúcim do notárskej úschovy, účel úschovy a presné podmienky jej uvoľnenia po splnení podmienok dohodnutých v Hlavnej zmluve (napr. povolenie vkladu vlastníckeho práva do katastra nehnuteľností alebo zápis zmeny spoločníka v obchodnom registri).`,
            isDeferred
              ? `b) Druhá notárska zápisnica (medzi Poskytovateľom a Objednávateľom): výslovne nadväzuje na Prvú notársku zápisnicu a na Cenové odporúčanie Poskytovateľa podľa Článku III ods. 3.2; neodvolateľne upravuje rozdelenie zloženej konečnej Kúpnej ceny tak, že po splnení zhodných podmienok Hlavnej zmluvy Notár vyplatí priamo: (i) sumu zodpovedajúcu Cene Objednávateľa (${formatEUR(calc.clientNetReceipt)}) na bankový účet Objednávateľa a (ii) celú zvyšnú časť zloženej konečnej Kúpnej ceny predstavujúcu Odmenu Poskytovateľa (modelovo ${formatEUR(calc.providerTotalInvoice)}) na bankový účet Poskytovateľa.`
              : `b) Druhá notárska zápisnica (medzi Poskytovateľom a Objednávateľom): výslovne nadväzuje na Prvú notársku zápisnicu a neodvolateľne upravuje rozdelenie zloženej Kúpnej ceny a platobné pokyny pre Notára tak, že po splnení zhodných podmienok Hlavnej zmluvy Notár vyplatí priamo: (i) sumu zodpovedajúcu Cene Objednávateľa (${formatEUR(calc.clientNetReceipt)}) na bankový účet Objednávateľa a (ii) sumu zodpovedajúcu Odmene Poskytovateľa (${formatEUR(calc.providerTotalInvoice)}) na bankový účet Poskytovateľa.`,
          ],
        },
        ...(data.includeCoProviderOption
          ? [
              {
                code: '5.3.',
                text: `Voliteľné určenie ďalšej obchodnej spoločnosti (ďalšieho Poskytovateľa) v Druhej notárskej zápisnici: Po oznámení konečnej Kúpnej ceny a pred začatím vyhotovovania notárskych zápisníc je Poskytovateľ oprávnený (na základe písomného oznámenia Objednávateľovi) označiť jednu alebo viacero ďalších obchodných spoločností (najmä s.r.o.) ako ďalšieho Poskytovateľa, ktorý sa na realizácii akvizičnej spolupráce spolupodieľa (napr. ${data.coProviderName}, IČO: ${data.coProviderIco}). V takom prípade sa celková Odmena v Druhej notárskej zápisnici rozdelí medzi pôvodného Poskytovateľa a ďalšieho Poskytovateľa v určenom pomere (modelovo: pôvodný Poskytovateľ ${calc.primaryProviderSharePercent} % = ${formatEUR(calc.primaryProviderShareAmount)} / ďalší Poskytovateľ ${data.coProviderSharePercent} % = ${formatEUR(calc.coProviderShareAmount)}) za splnenia týchto podmienok:`,
                subitems: [
                  'a) rozdelenie Odmeny nesmie navýšiť Cenu Objednávateľa ani celkovú sumu Odmeny platenú z notárskej úschovy,',
                  'b) ďalší Poskytovateľ disponuje príslušným podnikateľským oprávnením (voľná živnosť), pristúpi k Druhej notárskej zápisnici ako oprávnený príjemca svojho podielu (s vlastným IBAN) a vystaví Objednávateľovi samostatnú faktúru na svoj podiel podľa platných predpisov o DPH,',
                  'c) žiadne doplnenie ani zmena ďalšieho Poskytovateľa nemôže prebehnúť bez predchádzajúceho písomného súhlasu pôvodného Poskytovateľa; výplatou určených podielov všetkým Poskytovateľom z notárskej úschovy je celý záväzok Objednávateľa na úhradu Odmeny riadne splnený.',
                ],
              },
            ]
          : []),
        {
          code: data.includeCoProviderOption ? '5.4.' : '5.3.',
          text: `Neodvolateľnosť a krížová podmienka (Simultaneous Release): Objednávateľ podpisom tejto Zmluvy udeľuje súhlas s tým, aby obe notárske zápisnice obsahovali zhodné podmienky pre vydanie prostriedkov a doložku, podľa ktorej Objednávateľ nemôže jednostranne zmeniť alebo odvolať výplatné inštrukcie smerujúce k úhrade Odmeny Poskytovateľovi (resp. viacerým Poskytovateľom) bez predchádzajúceho písomného súhlasu pôvodného Poskytovateľa s úradne osvedčeným podpisom.`,
        },
        {
          code: data.includeCoProviderOption ? '5.5.' : '5.4.',
          text: `Notár poukáže príslušné finančné prostriedky z úschovy všetkým oprávneným stranám najneskôr do ${data.escrowReleaseDays} pracovných dní odo dňa preukázania splnenia všetkých podmienok určených v notárskych zápisniciach. Podpis Hlavnej zmluvy sa viaže na súčasné alebo predchádzajúce podpísanie oboch notárskych zápisníc.`,
        },
        {
          code: data.includeCoProviderOption ? '5.6.' : '5.5.',
          text: `Odmenu Notára a hotové výdavky spojené so zriadením notárskej úschovy znáša: ${getNotaryFeePayerLabel(data.notaryFeePaidBy)}. Ak sa takto nedohodne, každá strana hradí poplatok za vyhotovenie tej notárskej zápisnice, ktorej je zmluvnou stranou, pokiaľ ide o úkony presahujúce základnú úschovu.`,
        },
        {
          code: data.includeCoProviderOption ? '5.7.' : '5.6.',
          text: `V prípade, že dôjde k nesplneniu odkladacích podmienok Hlavnej zmluvy bez zavinenia Objednávateľa (napr. zamietnutie vkladu nie z viny Objednávateľa) a prostriedky sa podľa Prvej notárskej zápisnice vrátia Kupujúcemu, nárok na Odmenu za takto nezrealizovanú transakciu nevzniká. Tým nie je dotknutý nárok na zmluvnú pokutu a náhradu škody podľa Článku VII, ak transakcia zlyhala pre úmyselné konanie alebo porušenie Zmluvy zo strany Objednávateľa.`,
        },
      ],
      lawyerNote: {
        heading: data.includeCoProviderOption
          ? '2 zápisnice + delenie Odmeny pre ďalšiu s.r.o.'
          : 'Kritické odporúčanie k 2 zápisniciam u notára',
        body: data.includeCoProviderOption
          ? 'Pri zapojení ďalšej s.r.o. ako ďalšieho Poskytovateľa v Druhej zápisnici dbajte na tri veci: (1) každá s.r.o. musí mať voľnú živnosť a fakturovať svoj podiel samostatne (inak hrozí daňové riziko pri kontrole nákladu Objednávateľa), (2) súčet podielov presne rovná celkovej Odmene, (3) 1. zápisnica musí odkazovať na rozdelenie podľa 2. zápisnice.'
          : 'Slovenskí notári sú viazaní § 70–74 Notárskeho poriadku: zložené peniaze z úschovy môžu vydať len tomu, kto je v zápisnici o zložení označený ako oprávnený príjemca. Preto musí aj Prvá zápisnica obsahovať priamy odkaz na rozdelenie peňazí podľa Druhej zápisnice.',
        riskLevel: 'critical',
      },
    },
    {
      number: 'Článok VI',
      title: 'Prísna konkurenčná doložka, zákaz obchádzania a ochrana pred priamym obchodom',
      clauses: [
        {
          code: '6.1.',
          text: `Ochranné obdobie: Záväzok ochrany predstaveného Kupujúceho, prísny zákaz jeho obídenia a nárok Poskytovateľa na Odmenu trvajú počas celej doby trvania tejto Zmluvy a po dobu ${data.protectionMonths} mesiacov odo dňa jej skončenia alebo odo dňa Okamihu registrácie príslušného Kupujúceho podľa Článku IV, podľa toho, čo nastane neskôr (ďalej len „Ochranné obdobie“).`,
        },
        {
          code: '6.2.',
          text: `Prísny zákaz priameho obchodu a obchádzania (Anti-circumvention): Objednávateľ sa zaväzuje, že počas Ochranného obdobia neuzatvorí priamo ani prostredníctvom tretej osoby Hlavnú zmluvu ani inú právne či ekonomicky porovnateľnú dohodu (vrátane zmluvy o budúcej zmluve, rezervačnej zmluvy, zmluvy o pôžičke konvertibilnej na obchodný podiel, prevodu podielu v účelovo založenej spoločnosti — SPV, záložného práva s prepadnutím zálohu, nájmu s opciou na kúpu alebo opčnej zmluvy), ktorej predmetom je priamy alebo nepriamy prevod Predmetu prevodu alebo jeho podstatnej časti na Kupujúceho, bez účasti Poskytovateľa a bez súbežného vyplatenia plnej Odmeny Poskytovateľovi cez notársku úschovu podľa Článku V.`,
        },
        {
          code: '6.3.',
          text: `Rozsah pojmu Kupujúci a vyvrátiteľná domnienka obídenia: Za Kupujúceho predstaveného Poskytovateľom sa na účely tohto Článku a Článku VII považuje nielen pôvodne oznámená osoba, ale aj akákoľvek:`,
          subitems: [
            'a) osoba ovládaná alebo ovládajúca v zmysle § 66a Obchodného zákonníka alebo osoba tvoriaca s Kupujúcim podnikateľské zoskupenie,',
            'b) blízka osoba v zmysle § 116 a § 117 zákona č. 40/1964 Zb. Občiansky zákonník,',
            'c) štatutárny orgán, prokurista, člen dozornej rady, spoločník, tichý spoločník, kľúčový zamestnanec alebo osoba konajúca v zhode s pôvodne oznámeným Kupujúcim,',
            'd) účelovo založená právnická osoba (SPV), zverenecký fond alebo investičný nástroj, ktorého konečným užívateľom výhod podľa zákona č. 297/2008 Z. z. je pôvodne oznámený Kupujúci alebo niektorá z osôb podľa písm. a) až c).',
            'V prípade, ak dôjde počas Ochranného obdobia k prevodu Predmetu prevodu na niektorú z osôb podľa písm. a) až d) mimo mechanizmu podľa Článku V, platí domnienka, že Objednávateľ úmyselne obišiel Poskytovateľa, pokiaľ Objednávateľ do 7 pracovných dní od výzvy hodnoverne nepreukáže opak.',
          ],
        },
        ...(data.includeStrictNonCompete
          ? [
              {
                code: '6.4.',
                text: `Prísna konkurenčná doložka: V záujme ochrany oprávneného obchodného záujmu, akvizičného know-how a kontaktnej siete Poskytovateľa sa Objednávateľ výslovne zaväzuje, že počas celej doby trvania tejto Zmluvy a po dobu ${data.nonCompeteMonths} mesiacov po jej skončení (pokiaľ nie je Ochranné obdobie dlhšie):`,
                subitems: [
                  'a) nepoverí žiadneho iného akvizičného manažéra, sprostredkovateľa, investičného poradcu ani konkurenčnú osobu vyhľadávaním alebo oslovovaním Kupujúcich už riadne zaregistrovaných Poskytovateľom podľa Článku IV,',
                  'b) neposkytne kontakt, identifikačné údaje, cenovú stratégiu, investičné memorandum ani rokovacie podklady získané od Poskytovateľa žiadnej tretej osobe alebo konkurentovi Poskytovateľa,',
                  'c) neuzatvorí žiadny nadväzujúci, paralelný ani dodatočný obchodný kontrakt týkajúci sa Predmetu prevodu s Kupujúcim predstaveným Poskytovateľom s cieľom vyňať transakciu alebo jej časť z režimu tejto Zmluvy,',
                  'd) zdrží sa priameho či nepriameho ponúkania konkurenčných podmienok (najmä zníženej ceny bez zohľadnenia Odmeny Poskytovateľa) Kupujúcim zaregistrovaným v zmysle Článku IV.',
                ],
              },
            ]
          : []),
        {
          code: data.includeStrictNonCompete ? '6.5.' : '6.4.',
          text: nonSolicitationClause,
        },
        {
          code: data.includeStrictNonCompete ? '6.6.' : '6.5.',
          text: `Informačná a dôkazná povinnosť Objednávateľa: Ak má Poskytovateľ dôvodné podozrenie, že došlo k porušeniu tohto Článku, je Objednávateľ povinný na písomnú výzvu Poskytovateľa najneskôr do 10 pracovných dní predložiť písomné čestné vyhlásenie štatutárneho orgánu o tom, či a komu bol Predmet prevodu (alebo jeho časť) prevedený, spolu s kúpnou cenou a základnou identifikáciou nadobúdateľa v rozsahu potrebnom na overenie dodržania tejto Zmluvy.`,
        },
      ],
      lawyerNote: {
        heading: 'Právna sila konkurenčnej doložky (Non-Compete)',
        body: `Doložka je úmyselne vecne a personálne zameraná na registrovaných kupujúcich, akvizičnú sieť a Predmet prevodu (nie ako absolútny zákaz podnikania), aby bola v plnom súlade so zákonom č. 187/2021 Z. z. o ochrane hospodárskej súťaže a zásadou dobrých mravov. Vďaka tomu je v prípade sporu plne vymáhateľná na súde.`,
        riskLevel: 'critical',
      },
    },
    {
      number: 'Článok VII',
      title: 'Zmluvná pokuta za obídenie Poskytovateľa, úroky z omeškania a náhrada škody',
      clauses: [
        {
          code: '7.1.',
          text: `Zmluvná pokuta za priame obídenie Poskytovateľa: V prípade, ak Objednávateľ obíde Poskytovateľa a uzavrie Hlavnú zmluvu alebo inú ekonomicky ekvivalentnú transakciu (podľa Článku VI) priamo alebo nepriamo s Kupujúcim, ktorého kontakt Poskytovateľ zabezpečil a oznámil podľa Článku IV, alebo s jeho prepojenou osobou podľa bodu 6.3, a to bez účasti Poskytovateľa, bez uzatvorenia Druhej notárskej zápisnice alebo bez vyplatenia Odmeny Poskytovateľovi, je Objednávateľ povinný zaplatiť Poskytovateľovi zmluvnú pokutu vo výške najvyššej z nasledujúcich troch súm:`,
          subitems: isDeferred
            ? [
                `a) ${data.penaltyPercent} % zo skutočnej konečnej Kúpnej ceny dojednanej v Hlavnej zmluve alebo v Cenovom odporúčaní (podľa toho, čo je vyššie; modelovo ${formatEUR(calc.penaltyByPercent)}),`,
                `b) ${data.circumventionFeeMultiplier}-násobok Odmeny vypočítanej zo skutočnej alebo odporúčanej Kúpnej ceny (modelovo ${formatEUR(calc.penaltyByMultiplier)}), alebo`,
                `c) pevná minimálna suma ${formatEUR(data.penaltyMinEUR)} (uplatní sa vždy aj v prípade, že konečná Kúpna cena ešte nebola určená alebo ju Objednávateľ zatají).`,
                `Modelová rozhodná výška zmluvnej pokuty pri cene ${formatEUR(calc.offeredPurchasePrice)}: ${formatEUR(calc.penaltyAmount)}.`,
              ]
            : [
                `a) ${data.penaltyPercent} % z celkovej skutočnej Kúpnej ceny transakcie (orientačne ${formatEUR(calc.penaltyByPercent)}),`,
                `b) ${data.circumventionFeeMultiplier}-násobok dohodnutej Odmeny Poskytovateľa podľa Prílohy č. 1 (orientačne ${formatEUR(calc.penaltyByMultiplier)}), alebo`,
                `c) pevná minimálna suma ${formatEUR(data.penaltyMinEUR)}.`,
                `Aktuálna rozhodná výška zmluvnej pokuty podľa zadaných parametrov transakcie: ${formatEUR(calc.penaltyAmount)}.`,
              ],
        },
        ...(data.includeStrictNonCompete
          ? [
              {
                code: '7.2.',
                text: `Zmluvná pokuta za porušenie konkurenčnej doložky: Za každé jednotlivé porušenie prísnej konkurenčnej doložky podľa bodu 6.4 (najmä využitie konkurenčného sprostredkovateľa na kontakt zabezpečený Poskytovateľom alebo vyzradenie cenovej stratégie Poskytovateľa) alebo za nesplnenie informačnej povinnosti podľa bodu 6.6 je Objednávateľ povinný zaplatiť Poskytovateľovi zmluvnú pokutu vo výške ${formatEUR(data.nonCompetePenaltyEUR)}.`,
              },
            ]
          : []),
        {
          code: data.includeStrictNonCompete ? '7.3.' : '7.2.',
          text: `V prípade, ak Objednávateľ poruší povinnosť mlčanlivosti podľa Článku VIII, je povinný zaplatiť Poskytovateľovi zmluvnú pokutu vo výške 10 000,00 EUR za každé jednotlivé preukázané porušenie.`,
        },
        {
          code: data.includeStrictNonCompete ? '7.4.' : '7.3.',
          text: `Splatnosť, kumulácia a náhrada škody: Každá zmluvná pokuta podľa tohto Článku je splatná do 7 pracovných dní odo dňa doručenia písomnej výzvy Poskytovateľa na jeho bankový účet uvedený v záhlaví tejto Zmluvy. Zmluvné strany v zmysle § 300 a § 301 Obchodného zákonníka výslovne vyhlasujú, že výška dojednaných zmluvných pokút zodpovedá hodnote transakcie, investovaným akvizičným nákladom a strate dôveryhodnosti, a preto ju považujú za plne primeranú. Zaplatením zmluvnej pokuty nezaniká nárok Poskytovateľa na zaplatenie pôvodnej Odmeny, ani nárok na splnenie zabezpečenej povinnosti, ani nárok na náhradu škody v plnej výške vrátane ušlého zisku (§ 300 a § 379 Obchodného zákonníka; § 545 ods. 2 Občianskeho zákonníka sa v zmysle obchodnoprávnej úpravy nepoužije).`,
        },
        {
          code: data.includeStrictNonCompete ? '7.5.' : '7.4.',
          text: `Zmluvné pokuty podľa bodov 7.1 až 7.3 možno v prípade súbehu viacerých samostatných porušení uplatňovať kumulatívne. Pri omeškaní s úhradou akéhokoľvek peňažného záväzku podľa tejto Zmluvy má oprávnená strana nárok na zákonný úrok z omeškania v obchodnoprávnych vzťahoch podľa § 369 Obchodného zákonníka a paušálnu náhradu nákladov spojených s uplatnením pohľadávky.`,
        },
        ...(data.includeExekucnyTitulNote
          ? [
              {
                code: data.includeStrictNonCompete ? '7.6.' : '7.5.',
                text: `Notárska zápisnica ako exekučný titul (voliteľné zabezpečenie): Zmluvné strany sa môžu osobitne dohodnúť, že záväzok Objednávateľa uhradiť Odmenu a zmluvnú pokutu za obídenie Poskytovateľa podľa bodu 7.1 bude zároveň spísaný do osobitnej notárskej zápisnice so súhlasom s priamou vykonateľnosťou v zmysle § 45 ods. 2 písm. c) zákona č. 233/1995 Z. z. (Exekučný poriadok).`,
              },
            ]
          : []),
      ],
      lawyerNote: {
        heading: 'Maximálna ochrana: 3-úrovňový vzorec pokuty',
        body: 'Kombinácia (percento z ceny / násobok Odmeny / pevná minimálna suma) zaručuje, že Objednávateľovi sa ekonomicky nikdy neoplatí obchod zrealizovať bokom. Upozornenie: moderačné právo súdu (§ 301 OBZ) nie je možné zmluvne úplne vylúčiť, no odkaz na konkrétnu hodnotu transakcie a dobrovoľné vyhlásenie primeranosti výrazne znižuje riziko jeho zníženia. Notárska zápisnica s priamou vykonateľnosťou (bod 7.6) je najsilnejšia legálna páka na Slovensku.',
        riskLevel: 'critical',
      },
    },
    {
      number: 'Článok VIII',
      title: 'Dôvernosť informácií, obchodné tajomstvo a ochrana osobných údajov (GDPR)',
      clauses: [
        {
          code: '8.1.',
          text: `Všetky neverejné, finančné, technické, cenové a obchodné informácie poskytnuté medzi Zmluvnými stranami v súvislosti s touto Zmluvou, najmä výška Ceny Objednávateľa, kalkulácia Odmeny Poskytovateľa a totožnosť potenciálnych Kupujúcich, sa považujú za prísne dôverné a obchodné tajomstvo v zmysle § 17 a nasl. Obchodného zákonníka.`,
        },
        {
          code: '8.2.',
          text: `Zmluvné strany sa zaväzujú chrániť dôverné informácie najmenej s takou starostlivosťou ako vlastné obchodné tajomstvo a neposkytovať ich tretím osobám s výnimkou svojich právnych, daňových poradcov a Notára viazaných zákonnou povinnosťou mlčanlivosti. Povinnosť mlčanlivosti trvá 5 rokov po ukončení tejto Zmluvy.`,
        },
        {
          code: '8.3.',
          text: `Ochrana osobných údajov: Pokiaľ oznámenie o Kupujúcom (podľa Článku IV) obsahuje osobné údaje fyzických osôb (napr. konateľov, vlastníkov), Zmluvné strany ich spracúvajú ako samostatní prevádzkovatelia v súlade s Nariadením GDPR (EÚ) 2016/679 a zákonom č. 18/2018 Z. z., a to výlučne na právnom základe plnenia predzmluvných vzťahov a oprávneného záujmu na realizácii obchodnej transakcie.`,
        },
      ],
      lawyerNote: {
        heading: 'GDPR čistota pri e-mailovom zasielaní kontaktov',
        body: 'Posielaním kontaktov fyzických osôb (napr. meno, telefón a e-mail konateľa firmy) spracúvate osobné údaje. Uvedenie statusu samostatných prevádzkovateľov šetrí potrebu uzatvárať zložitú sprostredkovateľskú zmluvu podľa čl. 28 GDPR.',
        riskLevel: 'tax',
      },
    },
    {
      number: 'Článok IX',
      title: 'Vyhlásenia a záruky Zmluvných strán',
      clauses: [
        {
          code: '9.1.',
          text: `Objednávateľ vyhlasuje a zaručuje, že ku dňu podpisu tejto Zmluvy a po celú dobu jej trvania: (a) je výlučným vlastníkom Predmetu prevodu alebo disponuje platným písomným oprávnením s ním nakladať, (b) proti nemu nie je vedené konkurzné, reštrukturalizačné ani exekučné konanie brániace prevodu, a (c) na Predmete prevodu neviaznu nezverejnené predkupné práva ani zákazy scudzenia.`,
        },
        {
          code: '9.2.',
          text: `Poskytovateľ vyhlasuje a zaručuje, že disponuje platnými podnikateľskými oprávneniami na výkon akvizičnej, poradenskej a marketingovej činnosti podľa tejto Zmluvy, nie je v úpadku a bude pri výkone svojej činnosti konať odborne, eticky a bez poškodzovania dobrého mena Objednávateľa.`,
        },
      ],
      lawyerNote: {
        heading: 'Prevencia zbytočnej práce',
        body: 'Vyhlásenie Objednávateľa o právnej bezvadnosti a vlastníctve chráni Poskytovateľa pred situáciou, keď nájde kupujúceho, dohodne cenu a následne sa ukáže, že majetok podlieha exekúcii alebo predkupnému právu spoločníka.',
        riskLevel: 'protection',
      },
    },
    {
      number: 'Článok X',
      title: 'Doba trvania a ukončenie Zmluvy',
      clauses: [
        {
          code: '10.1.',
          text: `Táto Zmluva sa uzatvára na dobu určitú ${data.contractTermMonths} mesiacov odo dňa jej podpísania oboma Zmluvnými stranami. Ak žiadna zo Zmluvných strán neoznámi písomne druhej strane najmenej 30 dní pred uplynutím tejto doby, že nemá záujem na jej predĺžení, predlžuje sa doba trvania Zmluvy automaticky vždy o ďalších 6 mesiacov.`,
        },
        {
          code: '10.2.',
          text: `Ktorákoľvek zo Zmluvných strán môže Zmluvu vypovedať bez udania dôvodu písomnou výpoveďou s výpovednou lehotou 30 dní, ktorá začína plynúť prvým dňom nasledujúcim po doručení výpovede.`,
        },
        {
          code: '10.3.',
          text: `Zmluvné strany môžu od Zmluvy odstúpiť s okamžitou účinnosťou v prípade podstatného porušenia Zmluvy druhou stranou v zmysle § 345 Obchodného zákonníka (najmä opakované neposkytnutie pravdivých podkladov, porušenie mlčanlivosti alebo konanie smerujúce k obídeniu notárskej úschovy).`,
        },
        {
          code: '10.4.',
          text: `Ukončenie tejto Zmluvy akýmkoľvek spôsobom nemá vplyv na nároky na Odmenu týkajúce sa Kupujúcich riadne oznámených pred ukončením Zmluvy, ani na trvanie Ochranného obdobia (Článok VI), zmluvných pokút (Článok VII) a mlčanlivosti (Článok VIII).`,
        },
      ],
      lawyerNote: {
        heading: 'Prežitie ochranných klauzúl (Survival)',
        body: 'Bod 10.4 garantuje, že Objednávateľ nemôže „vypovedať zmluvu deň pred podpisom u notára“ a vyhnúť sa tak výplate Odmeny. Všetky ochrany bežia ďalej po celé Ochranné obdobie.',
        riskLevel: 'critical',
      },
    },
    {
      number: 'Článok XI',
      title: 'Doručovanie a elektronická komunikácia',
      clauses: [
        {
          code: '11.1.',
          text: `Všetky oznámenia, výzvy a iné podania podľa tejto Zmluvy sa vyhotovujú v slovenskom jazyku a doručujú sa písomne na adresy sídiel uvedené v záhlaví alebo elektronicky na nasledujúce určené e-mailové adresy: Objednávateľ — ${data.notificationEmailClient}; Poskytovateľ — ${data.notificationEmailProvider}.`,
        },
        {
          code: '11.2.',
          text: `Elektronická pošta odoslaná na určenú adresu druhej strany sa považuje za doručenú dňom jej odoslania, ak odosielateľ neobdrží automatické oznámenie o nedoručení. Zmenu e-mailovej alebo poštovej adresy sú Zmluvné strany povinné oznámiť druhej strane bez zbytočného odkladu.`,
        },
        {
          code: '11.3.',
          text: `Pre právne úkony smerujúce k zmene Ceny Objednávateľa, zmene tejto Zmluvy, odstúpeniu od Zmluvy a vzdaniu sa nároku na Odmenu sa vyžaduje písomná forma podpísaná štatutárnym orgánom oboch strán (alebo dokument podpísaný kvalifikovaným elektronickým podpisom — KEP).`,
        },
      ],
      lawyerNote: {
        heading: 'Rýchly e-mail vs. KEP',
        body: 'Bežná registrácia záujemcov prebieha operatívne bežným e-mailom (ktorý ma najnižšiu bariéru), zatiaľ čo zásadné zmeny ceny či dodatky vyžadujú písomný podpis alebo kvalifikovaný e-podpis (KEP).',
        riskLevel: 'protection',
      },
    },
    {
      number: 'Článok XII',
      title: 'Rozhodné právo, riešenie sporov a záverečné ustanovenia',
      clauses: [
        {
          code: '12.1.',
          text: `Táto Zmluva a všetky právne vzťahy z nej vyplývajúce sa riadia právnym poriadkom Slovenskej republiky, najmä príslušnými ustanoveniami Obchodného zákonníka a subsidiárne Občianskeho zákonníka.`,
        },
        {
          code: '12.2.',
          text: disputeClause,
        },
        {
          code: '12.3.',
          text: `Salvátorská klauzula: Ak sa niektoré ustanovenie tejto Zmluvy stane neplatným, neúčinným alebo nevykonateľným, nemá to vplyv na platnosť a účinnosť ostatných ustanovení Zmluvy. Zmluvné strany sa zaväzujú bezodkladne nahradiť takéto ustanovenie novým ustanovením, ktoré sa čo najviac blíži ekonomickému účelu pôvodného ustanovenia.`,
        },
        {
          code: '12.4.',
          text: `Táto Zmluva môže byť menená alebo dopĺňaná výlučne formou písomných, postupne číslovaných dodatkov podpísaných oboma Zmluvnými stranami. Neoddeliteľnou súčasťou tejto Zmluvy sú nasledujúce prílohy: Príloha č. 1 — Špecifikácia Predmetu prevodu a cenový list; Príloha č. 2 — Evidenčný list oznámeného Kupujúceho; Príloha č. 3 — Rámcové podmienky dvoch notárskych zápisníc.`,
        },
        {
          code: '12.5.',
          text: `Táto Zmluva je vyhotovená v dvoch (2) rovnopisoch s platnosťou originálu, pričom každá Zmluvná strana obdrží jeden (1) rovnopis (prípadne v elektronickej podobe s kvalifikovanými elektronickými podpismi). Zmluvné strany vyhlasujú, že si Zmluvu pozorne prečítali, jej obsahu porozumeli, vyjadruje ich slobodnú a vážnu vôľu a na znak súhlasu ju podpisujú.`,
        },
      ],
      lawyerNote: {
        heading: 'Záverečná istota',
        body: 'Zmluva obsahuje salvátorskú klauzulu a explicitný zoznam príloh. Pred ostrým podpisom odporúčam nechať doplniť identifikáciu Predmetu prevodu a zosúladiť text Druhej notárskej zápisnice priamo s vybraným slovenským notárom.',
        riskLevel: 'protection',
      },
    },
  ];
}
