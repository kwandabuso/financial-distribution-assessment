@regression @distribution-status
Feature: Retrieve client distribution status
  As a client support user
  I want to retrieve a distribution by client ID and period
  So that I can view the correct distribution status and amount

  Background:
    Given the local distribution API is available

  @smoke
  Scenario Outline: Retrieve a recorded distribution with its complete response contract
    When I request the distribution for client "<clientId>" and period "<period>"
    Then the HTTP response code should be 200
    And the JSON response should identify client "<clientId>", period "<period>", status "<status>", and amount <amount>

    Examples:
      | clientId | period  | status    | amount  |
      | C102     | 2026-06 | COMPLETED | 4606.24 |
      | C113     | 2026-04 | PENDING   | 3234    |
      | C120     | 2026-06 | FAILED    | 0       |

  @smoke @negative
  Scenario: Reject an unknown client
    When I request the distribution for client "INVALID" and period "2026-06"
    Then the HTTP response code should be 404
    And the JSON error should be "Client not found"

  @negative
  Scenario: Reject a missing period
    When I request the distribution for client "C102" without a period
    Then the HTTP response code should be 400
    And the JSON error should be "Period is required exactly once"
