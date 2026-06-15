@tc02
Feature: TC-02 Move a sector by 5-minute increments
  As a scheduler
  I want to nudge a sector left or right by 5 minutes
  So that I can fine-tune departure and arrival times precisely

  Background:
    Given I am logged in to Optifly
    When I open the Flow board for schedule "3576" season "W25"
    And I select the first sector that shows a time

  Scenario: Nudging right proposes a +5 minute change
    When I nudge the selected sector to the right
    Then a change confirmation should say the time will be increased by 5 minutes
    And I cancel the change

  Scenario: Nudging left proposes a -5 minute change
    When I nudge the selected sector to the left
    Then a change confirmation should say the time will be decreased by 5 minutes
    And I cancel the change

  Scenario: Cancelling a nudge leaves the sector time unchanged
    Given I note the selected sector's time
    When I nudge the selected sector to the right
    And I cancel the change
    Then the selected sector's time should be unchanged

