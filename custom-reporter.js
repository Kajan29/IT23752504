const fs = require('fs');
const path = require('path');

class MarkdownReporter {
  constructor() {
    this.results = [];
  }

  onBegin(config, suite) {
    console.log(`Starting test execution...`);
  }

  onTestEnd(test, result) {
    const testData = {
      title: test.title,
      status: result.status,
      duration: result.duration,
      input: null,
      actual: null,
      expected: null,
      testType: 'positive',
      error: null,
      uiData: null
    };

    // Determine test type from title
    if (test.title.includes('Neg_Fun') || test.title.includes('Neg_')) {
      testData.testType = 'negative';
    } else if (test.title.includes('UI_')) {
      testData.testType = 'ui';
    }

    // Extract data from test attachments or steps
    if (result.attachments) {
      result.attachments.forEach(attachment => {
        if (attachment.name === 'test-data') {
          try {
            const data = JSON.parse(attachment.body.toString());
            testData.input = data.input;
            testData.actual = data.actual;
            testData.expected = data.expected;
            testData.testType = data.testType || testData.testType;
            
            // For UI tests
            if (data.pageTitle) {
              testData.uiData = data;
            }
          } catch (e) {}
        }
      });
    }

    if (result.error) {
      testData.error = result.error.message;
    }

    this.results.push(testData);
  }

  onEnd(result) {
    const reportPath = path.join(__dirname, 'test-report.md');
    const positiveTests = this.results.filter(r => r.testType === 'positive' || r.title.includes('Pass_'));
    const negativeTests = this.results.filter(r => r.testType === 'negative' || r.title.includes('Neg_'));
    const uiTests = this.results.filter(r => r.testType === 'ui' || r.title.includes('UI_'));
    
    let markdown = `# Tamil Translation Tool - Test Execution Report\n\n`;
    markdown += `**Date:** ${new Date().toLocaleString()}\n\n`;
    markdown += `**Total Tests:** ${this.results.length}\n`;
    markdown += `**Passed:** ${this.results.filter(r => r.status === 'passed').length}\n`;
    markdown += `**Failed:** ${this.results.filter(r => r.status === 'failed').length}\n\n`;
    
    markdown += `### Test Breakdown\n`;
    markdown += `- **Positive Tests:** ${positiveTests.length} (Passed: ${positiveTests.filter(r => r.status === 'passed').length})\n`;
    markdown += `- **Negative Tests:** ${negativeTests.length} (Passed: ${negativeTests.filter(r => r.status === 'passed').length})\n`;
    markdown += `- **UI Tests:** ${uiTests.length} (Passed: ${uiTests.filter(r => r.status === 'passed').length})\n\n`;
    markdown += `---\n\n`;

    // Positive Tests Section
    if (positiveTests.length > 0) {
      markdown += `# Positive Tests (${positiveTests.length})\n\n`;
      positiveTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.input) {
          markdown += `**Input (English):** \n\`\`\`\n${test.input}\n\`\`\`\n\n`;
        }

        if (test.actual) {
          markdown += `**Website Output (Tamil):** \n\`\`\`\n${test.actual}\n\`\`\`\n\n`;
        }

        if (test.expected) {
          markdown += `**Expected Output (Tamil):** \n\`\`\`\n${test.expected}\n\`\`\`\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    // Negative Tests Section
    if (negativeTests.length > 0) {
      markdown += `# Negative Tests (${negativeTests.length})\n\n`;
      negativeTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.input) {
          markdown += `**Input (Invalid):** \n\`\`\`\n${test.input}\n\`\`\`\n\n`;
        }

        if (test.actual) {
          markdown += `**Website Output:** \n\`\`\`\n${test.actual}\n\`\`\`\n\n`;
        }

        if (test.expected) {
          markdown += `**Should NOT Contain:** \n\`\`\`\n${test.expected}\n\`\`\`\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    // UI Tests Section
    if (uiTests.length > 0) {
      markdown += `# UI Tests (${uiTests.length})\n\n`;
      uiTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        markdown += `## ${index + 1}. ${test.title}\n\n`;
        markdown += `**Status:** ${statusEmoji} ${test.status.toUpperCase()}\n\n`;
        markdown += `**Duration:** ${test.duration}ms\n\n`;

        if (test.uiData) {
          markdown += `**UI Test Results:**\n\n`;
          markdown += `- **Page Title:** ${test.uiData.pageTitle}\n`;
          markdown += `- **Input Box Visible:** ${test.uiData.inputBoxVisible ? '✅ Yes' : '❌ No'}\n`;
          markdown += `- **Input Box Editable:** ${test.uiData.inputBoxEditable ? '✅ Yes' : '❌ No'}\n`;
          markdown += `- **Test Input:** \`${test.uiData.testInput}\`\n`;
          markdown += `- **Actual Output:** \`${test.uiData.actualOutput}\`\n`;
          markdown += `- **Screenshot:** ${test.uiData.screenshotPath}\n\n`;
        }

        if (test.error) {
          markdown += `**Error:**\n\`\`\`\n${test.error}\n\`\`\`\n\n`;
        }

        markdown += `---\n\n`;
      });
    }

    fs.writeFileSync(reportPath, markdown);
    console.log(`\n✅ Markdown report generated: ${reportPath}`);
    console.log(`   - Positive Tests: ${positiveTests.length}`);
    console.log(`   - Negative Tests: ${negativeTests.length}`);
    console.log(`   - UI Tests: ${uiTests.length}`);
    
    // Generate test-cases.md with all test data
    this.generateTestCasesMarkdown(positiveTests, negativeTests, uiTests);
  }
  
  generateTestCasesMarkdown(positiveTests, negativeTests, uiTests) {
    const testCasesPath = path.join(__dirname, 'test-cases.md');
    
    const posPassed = positiveTests.filter(r => r.status === 'passed').length;
    const posFailed = positiveTests.filter(r => r.status === 'failed').length;
    const negPassed = negativeTests.filter(r => r.status === 'passed').length;
    const negFailed = negativeTests.filter(r => r.status === 'failed').length;
    const totalTests = positiveTests.length + negativeTests.length;
    const totalPassed = posPassed + negPassed;
    const totalFailed = posFailed + negFailed;
    
    let md = `# Test Cases Documentation\n\n`;
    md += `**Generated:** ${new Date().toLocaleString()}\n\n`;
    md += `---\n\n`;
    
    // Summary Table
    md += `## Summary\n\n`;
    md += `| Category | Total | Passed | Failed |\n`;
    md += `|----------|-------|--------|--------|\n`;
    md += `| Positive Tests | ${positiveTests.length} | ${posPassed} | ${posFailed} |\n`;
    md += `| Negative Tests | ${negativeTests.length} | ${negPassed} | ${negFailed} |\n`;
    md += `| **Total** | **${totalTests}** | **${totalPassed}** | **${totalFailed}** |\n\n`;
    md += `---\n\n`;
    
    // Positive Tests Section
    if (positiveTests.length > 0) {
      md += `## Positive Test Cases\n\n`;
      positiveTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        const testId = test.title.match(/(Pos_Fun_\d+)/)?.[1] || `Pos_${index + 1}`;
        
        md += `### ${testId}: ${test.title.replace(/Pos_Fun_\d+:\s*/, '')}\n\n`;
        md += `| Field | Value |\n`;
        md += `|-------|-------|\n`;
        md += `| **Status** | ${statusEmoji} ${test.status.toUpperCase()} |\n`;
        md += `| **Input** | \`${this.escapeForTable(test.input || 'N/A')}\` |\n`;
        md += `| **Website Output** | \`${this.escapeForTable(test.actual || 'N/A')}\` |\n`;
        md += `| **Expected Output** | \`${this.escapeForTable(test.expected || 'N/A')}\` |\n`;
        md += `| **Duration** | ${test.duration}ms |\n`;
        
        if (test.error) {
          md += `| **Error** | \`${this.escapeForTable(test.error)}\` |\n`;
        }
        
        md += `\n---\n\n`;
      });
    }
    
    // Negative Tests Section
    if (negativeTests.length > 0) {
      md += `## Negative Test Cases\n\n`;
      negativeTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        const testId = test.title.match(/(Neg_Fun_\d+)/)?.[1] || `Neg_${index + 1}`;
        
        md += `### ${testId}: ${test.title.replace(/Neg_Fun_\d+:\s*/, '')}\n\n`;
        md += `| Field | Value |\n`;
        md += `|-------|-------|\n`;
        md += `| **Status** | ${statusEmoji} ${test.status.toUpperCase()} |\n`;
        md += `| **Input** | \`${this.escapeForTable(test.input || 'N/A')}\` |\n`;
        md += `| **Website Output** | \`${this.escapeForTable(test.actual || 'N/A')}\` |\n`;
        md += `| **Expected Output** | \`${this.escapeForTable(test.expected || 'N/A')}\` |\n`;
        md += `| **Duration** | ${test.duration}ms |\n`;
        
        if (test.error) {
          md += `| **Error** | \`${this.escapeForTable(test.error)}\` |\n`;
        }
        
        md += `\n---\n\n`;
      });
    }
    
    // UI Tests Section
    if (uiTests.length > 0) {
      md += `## UI Test Cases\n\n`;
      uiTests.forEach((test, index) => {
        const statusEmoji = test.status === 'passed' ? '✅' : '❌';
        
        md += `### UI_${index + 1}: ${test.title}\n\n`;
        md += `| Field | Value |\n`;
        md += `|-------|-------|\n`;
        md += `| **Status** | ${statusEmoji} ${test.status.toUpperCase()} |\n`;
        md += `| **Duration** | ${test.duration}ms |\n`;
        
        if (test.uiData) {
          md += `| **Page Title** | \`${this.escapeForTable(test.uiData.pageTitle || 'N/A')}\` |\n`;
          md += `| **Input Box Visible** | ${test.uiData.inputBoxVisible ? '✅ Yes' : '❌ No'} |\n`;
          md += `| **Input Box Editable** | ${test.uiData.inputBoxEditable ? '✅ Yes' : '❌ No'} |\n`;
        }
        
        if (test.error) {
          md += `| **Error** | \`${this.escapeForTable(test.error)}\` |\n`;
        }
        
        md += `\n---\n\n`;
      });
    }
    
    fs.writeFileSync(testCasesPath, md);
    console.log(`✅ Test cases markdown generated: ${testCasesPath}`);
  }
  
  escapeForTable(str) {
    if (!str) return 'N/A';
    return str
      .replace(/\|/g, '\\|')
      .replace(/\n/g, ' ')
      .replace(/`/g, "'")
      .substring(0, 200);
  }
}

module.exports = MarkdownReporter;
