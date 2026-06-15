@tc01 @smoke
Feature: TC-01 Flow page loads with correct schedule context
  As a scheduler
  I want the Flow board to load with the correct schedule, season, fleets and sectors
  So that I can trust the data I am planning against

  Background:
    Given I am logged in to Optifly
    When I open the Flow board for schedule "3576" season "W25"

  Scenario: Flow board shows the correct schedule context
    Then the Flow board URL should be loaded
    And the schedule title should be "Test Schedule"
    And the "Flow" tab should be active
    And I should see the fleet group "OF 21A"
    And I should see the fleet group "OF 320"
    And at least one sector should be rendered on the timeline
