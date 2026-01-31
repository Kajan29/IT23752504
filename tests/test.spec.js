const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Store test results for markdown update
const testResults = [];

async function runTest(page, testInfo, input, expectedOutput) {
  let actualOutput = '';
  const testName = testInfo.title;
  // Extract test ID like "Pos_Fun_0001" or "Neg_Fun_0001"
  const testIdMatch = testName.match(/(Pos_Fun_\d+|Neg_Fun_\d+)/);
  const testId = testIdMatch ? testIdMatch[1] : testName;
  const testType = testName.includes('Neg_') ? 'negative' : 'positive';

  console.log(`\n${'='.repeat(80)}`);
  console.log(`🧪 RUNNING: ${testName}`);
  console.log(`${'='.repeat(80)}`);
  console.log(`📥 Input: ${input.substring(0, 100)}${input.length > 100 ? '...' : ''}`);

  try {
    console.log(`🌐 Navigating to website...`);
    await page.goto('https://tamil.changathi.com', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });

    // Wait for page to load
    await page.waitForTimeout(1000);

    // Find input textarea
    const inputBox = page.locator('textarea').first();
    await inputBox.waitFor({ state: 'visible', timeout: 10000 });
    
    console.log(`⌨️  Typing input character by character...`);
    await inputBox.click();
    
    // Type character by character to trigger real-time Tamil conversion
    await inputBox.pressSequentially(input, { delay: 50 });
    
    // Press space at end to finalize conversion
    await inputBox.press('Space');
    
    console.log(`⏳ Waiting for conversion...`);
    await page.waitForTimeout(1000);

    // Get the converted Tamil output from the textarea
    actualOutput = await inputBox.inputValue().catch(() => '');
    actualOutput = actualOutput?.trim() || '';
    
    console.log(`📤 Expected Output: ${expectedOutput.substring(0, 100)}${expectedOutput.length > 100 ? '...' : ''}`);
    console.log(`📤 Actual Output (Website): ${actualOutput.substring(0, 100)}${actualOutput.length > 100 ? '...' : ''}`);
    
    // Take screenshot
    const screenshotDir = path.join('test-results', `${testId}`);
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
    await page.screenshot({ path: path.join(screenshotDir, 'screenshot.png'), fullPage: true });
    
    // Attach test data for reporter to capture
    await testInfo.attach('test-data', {
      body: JSON.stringify({
        input: input,
        actual: actualOutput,
        expected: expectedOutput,
        testType: testType
      }),
      contentType: 'application/json'
    });
    
    console.log(`✅ TEST COMPLETED!`);
    console.log(`${'='.repeat(80)}\n`);

  } catch (err) {
    // Attach test data even on failure for reporter to capture
    await testInfo.attach('test-data', {
      body: JSON.stringify({
        input: input,
        actual: actualOutput || 'Error: ' + err.message,
        expected: expectedOutput,
        testType: testInfo.title.includes('Neg_') ? 'negative' : 'positive'
      }),
      contentType: 'application/json'
    });
    
    console.log(`❌ TEST FAILED: ${err.message}`);
    throw err;
  }
}test('Pos_Fun_0001: Daily usage sentence with normal casing and spacing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Naan_pogiren_mela_mela.',
    'நான்_போகிறேன்_மேல_மேல.'
  );
});

test('Pos_Fun_0002: Future tense question with multiple spaces', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Naaliku    naangal kovilukku povomo?',
    'நாளைக்கு     நாங்கள் கோவிலுக்கு போவோமோ?'
  );
});

test('Pos_Fun_0003: Mixed uppercase lowercase sentence with hyphen symbols', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'NaN NeHhU MannAr-ku pOdu KilinochChi-la Irundhu vAnthAnan.',
    'நன் நேத்து மன்னர்-கு போடு கிளிநொச்சி-ல இருந்து வந்தான்.'
  );
});

test('Pos_Fun_0004: Proverb sentence with punctuation symbols', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Suvai arinthu naavaatra venduvar, Naavaatri yaavattrum yaapparithu.',
    'சுவை அறிந்து நாவாற்ற வேண்டுவர், நாவாற்றி யாவற்றும் யாப்பறித்து.'
  );
});

test('Pos_Fun_0005: Informal spoken expression with normal spacing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Avanoda mugam minnal maari thondrudhu.',
    'அவனோட முகம் மின்னல் மாறி தோன்றுது.'
  );
});

test('Pos_Fun_0006: Multi-line input with line breaks and formatting', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
`Mounathin satham ketkaatha alavukku,
Kanneerum sirippum serndhu varum iravu.`,
`மௌனத்தின் சத்தம் கேட்காத அளவுக்கு,
கண்ணீரும் சிரிப்பும் சேர்ந்தது வரும் இரவு.`
  );
});

test('Pos_Fun_0007: Sentence with repeated emphasis words', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
`MOVaa mudhalvan mukhamoonru nokki,
Moovezhu ulagum udaiyaan oruvan`,
`மூவா முதல்வன் முகமூன்று நோக்கி,
மூவெழு உலகும் உடையான் ஒருவன்`
  );
});

test('Pos_Fun_0008: Simple sentence with lowercase words', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Karka kasadara karpavai katrapin, Nirka atharkuth thaga.',
    'கற்க கசடற கற்பவை கற்றபின், நிற்க அதற்குத் தக.'
  );
});

test('Pos_Fun_0009: Plural future tense question with punctuation', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Avargal naaliku varuvaargalo?',
    'அவர்கள் நாளைக்கு வருவார்களோ?'
  );
});

test('Pos_Fun_0010: Positive declarative sentence with proper spacing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Arivudaimai ellaavatrkum melagum.',
    'அறிவுடைமை எல்லாவற்றுக்கும் மேலாகும்.'
  );
});

test('Pos_Fun_0011: Compound sentence with comma punctuation', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Selvam serkkum palliyillai, Arivu serkkum palli vendum.',
    'செல்வம் சேர்க்கும் பள்ளியில், அறிவு சேர்க்கும் பள்ளி வேண்டும்.'
  );
});

test('Pos_Fun_0012: Very short sentence without extra spaces', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Aiyam ittu un.',
    'ஐயம் இட்டு உன்.'
  );
});

test('Pos_Fun_0013: Long paragraph input with line breaks', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
`Neerarum kadal uthutha nilamadandai,
Kezhilozhugum seerarum vathanamenath thigal,
Parathak kandam idhil,`,
`நீரரும் கடல் உத்து நிலமடண்டை,
கீழிலொழுகும் சீறரும் வதனமேனத் திகல்,
பரதக் கண்டம் இதில்,`
  );
});

test('Pos_Fun_0014: Sentence with negative meaning words', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Buththi ulla manidhan ellaam vettri kaanbadhillai.',
    'புத்தி உள்ள மனிதன் எல்லாம் வெற்றி காண்பதில்லை.'
  );
});

test('Pos_Fun_0015: Interrogative poetic sentence with symbol', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Sooriya chandiraroo?',
    'சூரிய சந்திரரோ?'
  );
});

test('Pos_Fun_0016: Descriptive sentence with proper spacing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Vizhiyin sel ukal vaal nira vellathil muzugi.',
    'விழியன் செல் உள் வாழ் நிற வெள்ளத்தில் நுஸுகி.'
  );
});

test('Pos_Fun_0017: Past tense sentence with normal casing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Naam nindru pesiya nuna marathai vetti vittargal.',
    'நாம் நின்று பேசிய நுணா மரத்தை வெட்டி விட்டார்கள்.'
  );
});

test('Pos_Fun_0018: Frequently used rural expression', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Pazhanganchiyum payathan thuvaiyalum.',
    'பழங்கஞ்சியும் பயத்தன் துவையலும்.'
  );
});

test('Pos_Fun_0019: Sentence with pronoun variation', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Neeyo alavu sari illai endru sonnaaye.',
    'நீயோ அளவு சரி இல்லை என்று சொன்னாயே.'
  );
});

test('Pos_Fun_0020: Complex sentence with abstract meaning', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Panithuliyin nuniyil prathibalikkinradhu sooriyan.',
    'பனித்துளியின் நுனியில் பிரதிபலிக்கின்றது சூரியன்.'
  );
});

test('Pos_Fun_0021: Abstract emotional sentence with proper spacing', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Un ninaivugal ennai theendi thedalai adhigappaduthugiradhu.',
    'உன் நினைவுகள் என்னை தேடி தேடலை அதிகப்படுத்துகிறது.'
  );
});

test('Pos_Fun_0022: Sentence with mythological proper noun', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Iruvathu kan Ravananukku irundha pothum.',
    'இருவது கண் ராவணனுக்கு இருந்த போது.'
  );
});

test('Pos_Fun_0023: Joined word sentence without spaces', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Kazhuthaikkutheriyumakarpooravaasanai',
    'கழுதைக்குதெரியுமாகற்பூரவாசனை'
  );
});

test('Pos_Fun_0024: Polite interrogative request sentence', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Ungalukku sondhamaanadhu ondru?',
    'உங்களுக்கு சொந்தமானது ஒன்று?'
  );
});

test('Neg_Fun_0001: Handle special characters in informal input', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'naan nalaikku car la school ku poguvan!!!',
    'நான் நாளைக்கு car ல school கு போகுவன்!!!'
  );
});

test('Neg_Fun_0002: Handle joined words without spaces', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'naanXXnethuXXnalaikuXX',
    'நான்XXநேத்துXXநாளைக்கு'
  );
});

test('Neg_Fun_0003: Handle numeric-only input', async ({ page }, testInfo) => {
  await runTest(page, testInfo, '123456789', '123456789');
});

test('Neg_Fun_0004: Handle mixed Tamil-English quoted text', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'avan ennda sonnan "What is your name?" enddu',
    'அவன் என்னட சொன்னான் "What is your name?" எண்டு'
  );
});

test('Neg_Fun_0005: Handle mixed English technical terms', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'naan intha murai Wifi Pakage podala',
    'நான் இந்த முறை Wifi Pakage போடல'
  );
});

test('Neg_Fun_0006: Handle English abbreviations in sentence', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'Ennaku innum OTP varala',
    'என்னக்கு இன்னும் OTP வரல'
  );
});

test('Neg_Fun_0007: Handle measurements with English units', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'ennda weight 10 KG athoda enda height 5 feet',
    'என்னட weight 10 KG அதோட என்னட height 5 feet'
  );
});

test('Neg_Fun_0008: Handle date format inside sentence', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'avan kadasiya  10/06/2025 vanthavan',
    'அவன் கடசியா  10/06/2025 வந்தவன்'
  );
});

test('Neg_Fun_0009: Handle time format with mixed language', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    'nalaiku event 10:30 AM start aagum',
    'நாளைக்கு event 10:30 AM start ஆகும்'
  );
});

test('Neg_Fun_0010: Handle units with numeric values', async ({ page }, testInfo) => {
  await runTest(page, testInfo,
    '1000 ml petrol vanga ponan',
    '1000 ml petrol வாங்க போனான்'
  );
});
